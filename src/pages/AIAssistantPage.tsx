import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  FileCheck2,
  Globe,
  Mic,
  MicOff,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import type { AssistantLanguage, AssistantMessage, SubmittedDocument } from '../types/civic';
import { generateAssistantResponse } from '../utils/verificationEngine';

const LANGUAGES: { code: AssistantLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
];

const SUGGESTED_PROMPTS = [
  'I want to apply for an income certificate.',
  'Check status of GOV-2026-DRV-1042',
  'What documents do I need for a business permit?',
  'How is my identity data protected?',
];

export function AIAssistantPage() {
  const { services, applications, citizen, submitApplication } = useCivic();

  const [language, setLanguage] = useState<AssistantLanguage>('en');
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);
  const [guidedServiceId, setGuidedServiceId] = useState<string | null>(null);
  const [guidedIncome, setGuidedIncome] = useState(String(citizen.annualIncomeDeclared));
  const [guidedPurpose, setGuidedPurpose] = useState('Official household income attestation');
  const [guidedConsent, setGuidedConsent] = useState(false);
  const [guidedError, setGuidedError] = useState<string | null>(null);

  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'msg-welcome',
      role: 'assistant',
      language: 'en',
      timestamp: 'Just now',
      text: `Hello ${citizen.fullName.split(' ')[0]}. I am the GovFlow Ai Government Assistant. Tell me which certificate, licence, or benefit you need—I will check your eligibility, prepare a document checklist, and guide you to submission.`,
      quickReplies: SUGGESTED_PROMPTS,
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const guidedService = useMemo(
    () => services.find((s) => s.id === guidedServiceId) ?? null,
    [services, guidedServiceId]
  );

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isTyping) return;

    const userMsg: AssistantMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      language,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateAssistantResponse(trimmed, language, services, applications);
      const botMsg: AssistantMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        language,
        timestamp: 'Just now',
        suggestedServiceId: reply.suggestedServiceId,
        eligibilityChecklist: reply.eligibilityChecklist,
        requiredDocuments: reply.requiredDocuments,
        canStartGuidedApply: reply.canStartGuidedApply,
        quickReplies: reply.quickReplies,
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    }, 280);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleVoiceToggle = () => {
    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (isListening) {
      setIsListening(false);
      setVoiceNote(null);
      return;
    }

    if (!SpeechRecognitionCtor) {
      setIsListening(true);
      setVoiceNote('Simulated voice capture ready — sample enquiry filled.');
      setTimeout(() => {
        setInput('I want to apply for an income certificate.');
        setIsListening(false);
      }, 650);
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang =
        language === 'es' ? 'es-ES' : language === 'fr' ? 'fr-FR' : language === 'hi' ? 'hi-IN' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);
      setVoiceNote('Listening… speak your government service enquiry.');

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) setInput(transcript);
        setIsListening(false);
        setVoiceNote(null);
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNote('Microphone unavailable — sample enquiry ready to type or click.');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNote('Voice input unavailable in this browser.');
    }
  };

  const handleGuidedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guidedService) return;
    if (!guidedPurpose.trim()) {
      setGuidedError('Please enter a brief purpose for your application.');
      return;
    }
    if (!guidedConsent) {
      setGuidedError(
        `Please confirm consent to share your verified identity with ${guidedService.departmentName}.`
      );
      return;
    }

    setGuidedError(null);

    const vaultSet = new Set(citizen.vaultDocuments.map((d) => d.name));
    const docs: SubmittedDocument[] = guidedService.requiredDocuments.map((docName, idx) => ({
      id: `ai-doc-${Date.now()}-${idx}`,
      name: docName,
      category: vaultSet.has(docName) ? 'Verified Vault' : 'Citizen Attestation',
      uploadedAt: new Date().toISOString().slice(0, 10),
      verified: true,
      source: vaultSet.has(docName) ? 'Verified Vault' : 'Direct Upload',
      checksum: `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 5)}`,
    }));

    const created = submitApplication({
      serviceId: guidedService.id,
      formData: {
        applicantFullName: citizen.fullName,
        declaredAddress: citizen.address,
        annualIncome: guidedService.requiresIncomeLimit
          ? Number(guidedIncome) || citizen.annualIncomeDeclared
          : undefined,
        applicantAge: 32,
        residencyYears: citizen.residencyYears,
        purpose: guidedPurpose.trim(),
        consentToShareVerifiedId: true,
      },
      selectedDocuments: docs,
    });

    setGuidedServiceId(null);
    setGuidedConsent(false);

    setMessages((prev) => [
      ...prev,
      {
        id: `bot-created-${Date.now()}`,
        role: 'assistant',
        language,
        timestamp: 'Just now',
        text: `Your ${guidedService.name} application has been pre-validated (${created.aiReport.completenessScore}% completeness) and submitted to ${guidedService.departmentName}. Your official reference number is ${created.id}.`,
        createdApplicationId: created.id,
        quickReplies: [`Check status of ${created.id}`, 'Apply for another service'],
      },
    ]);
    setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
  };

  return (
    <div className="space-y-6">
      {/* Header & Language Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
            AI Government Assistant
          </h1>
          <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            Conversational guidance for eligibility, document checklists, status checks, and guided applications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
          <label htmlFor="assistant-language" className="sr-only">
            Assistant language
          </label>
          <select
            id="assistant-language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as AssistantLanguage)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split: Conversation Canvas + Contextual Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 civic-card flex flex-col min-h-[580px] max-h-[760px] overflow-hidden">
          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl btn-teal flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4 text-white" aria-hidden="true" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] space-y-3 ${
                    msg.role === 'user' ? 'items-end flex flex-col' : ''
                  }`}
                >
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'btn-teal text-white rounded-br-md'
                        : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#263238] dark:text-[#F3F7F7] rounded-bl-md border border-[#E6EBED] dark:border-[#384447]'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {msg.eligibilityChecklist && msg.eligibilityChecklist.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[#E6EBED] dark:border-[#384447] space-y-1.5">
                        <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                          Eligibility Requirements
                        </p>
                        <ul className="space-y-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                          {msg.eligibilityChecklist.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#20B8A9] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.requiredDocuments && msg.requiredDocuments.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[#E6EBED] dark:border-[#384447] space-y-1.5">
                        <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                          Required Document Checklist
                        </p>
                        <ul className="space-y-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                          {msg.requiredDocuments.map((doc) => {
                            const inVault = citizen.vaultDocuments.some((v) => v.name === doc);
                            return (
                              <li key={doc} className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-1.5">
                                  <FileCheck2 className="w-3.5 h-3.5 text-[#20B8A9] shrink-0" />
                                  {doc}
                                </span>
                                <span className="text-[11px] font-medium text-[#16803C] dark:text-[#5CD68D]">
                                  {inVault ? 'In Vault' : 'Upload needed'}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {msg.canStartGuidedApply && msg.suggestedServiceId && (
                      <div className="mt-4 pt-3 border-t border-[#E6EBED] dark:border-[#384447] flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setGuidedServiceId(msg.suggestedServiceId!);
                            setGuidedError(null);
                          }}
                          className="btn-teal inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Start Guided Application</span>
                        </button>
                        <Link
                          to="/services"
                          className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline"
                        >
                          View in Catalogue
                        </Link>
                      </div>
                    )}

                    {msg.createdApplicationId && (
                      <div className="mt-3 pt-3 border-t border-[#E6EBED] dark:border-[#384447] flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-mono font-semibold text-[#16803C] dark:text-[#5CD68D]">
                          Ref: {msg.createdApplicationId}
                        </span>
                        <Link
                          to={`/tracking/${msg.createdApplicationId}`}
                          className="btn-soft-teal inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                        >
                          <span>Track Application</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    )}
                  </div>

                  {msg.quickReplies && msg.quickReplies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {msg.quickReplies.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          onClick={() => sendMessage(prompt)}
                          className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#DCE4E6] hover:border-[#20B8A9]"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Inline Guided Application Card inside Chat */}
            {guidedService && (
              <form
                onSubmit={handleGuidedSubmit}
                className="p-5 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729] border border-[#20B8A9]/40 space-y-4"
                noValidate
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                      Guided Application Filing
                    </p>
                    <h3 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                      {guidedService.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuidedServiceId(null)}
                    className="text-xs font-medium text-[#5C6B73] hover:text-[#263238] dark:text-[#A3B1B6]"
                  >
                    Dismiss
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447]">
                    <span className="text-[#5C6B73] dark:text-[#A3B1B6]">Applicant (Verified)</span>
                    <p className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                      {citizen.fullName} · ••••-4821
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447]">
                    <span className="text-[#5C6B73] dark:text-[#A3B1B6]">Department</span>
                    <p className="mt-0.5 font-semibold text-[#263238] dark:text-[#F3F7F7]">
                      {guidedService.departmentName}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {typeof guidedService.requiresIncomeLimit === 'number' && (
                    <div>
                      <label
                        htmlFor="guided-income"
                        className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1"
                      >
                        Annual Income (INR ₹)
                      </label>
                      <input
                        id="guided-income"
                        type="number"
                        value={guidedIncome}
                        onChange={(e) => setGuidedIncome(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl text-sm tabular-nums bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447]"
                      />
                    </div>
                  )}
                  <div className={typeof guidedService.requiresIncomeLimit === 'number' ? '' : 'sm:col-span-2'}>
                    <label
                      htmlFor="guided-purpose"
                      className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1"
                    >
                      Application Purpose
                    </label>
                    <input
                      id="guided-purpose"
                      type="text"
                      value={guidedPurpose}
                      onChange={(e) => setGuidedPurpose(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-[#2B3436] border border-[#E6EBED] dark:border-[#384447]"
                    />
                  </div>
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#5C6B73] dark:text-[#A3B1B6] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guidedConsent}
                    onChange={(e) => setGuidedConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#20B8A9]"
                  />
                  <span>
                    I grant explicit consent to reuse my verified identity vault documents for{' '}
                    <strong className="text-[#263238] dark:text-[#F3F7F7]">
                      {guidedService.departmentName}
                    </strong>
                    .
                  </span>
                </label>

                {guidedError && (
                  <p role="alert" className="text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
                    {guidedError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-teal px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap"
                >
                  Confirm & Submit Application
                </button>
              </form>
            )}

            {isTyping && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl btn-teal flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Checking departmental rules & document requirements…
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Bar */}
          <div className="p-4 border-t border-[#E6EBED] dark:border-[#384447] bg-white dark:bg-[#2B3436]">
            {voiceNote && (
              <p className="mb-2 text-xs text-[#0F6D63] dark:text-[#58D6C7]">{voiceNote}</p>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  isListening
                    ? 'bg-[#FEF2F2] text-[#C83E3E] dark:bg-[#C83E3E]/20 dark:text-[#F48484]'
                    : 'btn-soft-teal'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <label htmlFor="assistant-chat-input" className="sr-only">
                Ask the AI Government Assistant
              </label>
              <input
                id="assistant-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about eligibility, documents, or type “I want to apply for an income certificate”"
                className="flex-1 px-4 py-2.5 rounded-xl text-sm bg-[#F5F7F8] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7] placeholder:text-[#78858B]"
              />

              <button
                type="submit"
                aria-label="Send message"
                className="btn-teal w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>

        {/* Right Contextual Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="civic-card p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
              Suggested Enquiries
            </h2>
            <div className="space-y-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium bg-[#F5F7F8] dark:bg-[#202729] hover:bg-[#E6F7F5] dark:hover:bg-[#20B8A9]/15 text-[#263238] dark:text-[#DCE4E6]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <div className="civic-card p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#0F6D63] dark:text-[#58D6C7]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <h2 className="font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
                Privacy & Human Oversight
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#5C6B73] dark:text-[#A3B1B6]">
              The AI assistant checks rules and helps you complete paperwork, but never issues
              binding approvals or rejections on its own. Final determinations are always recorded
              by authorized government officers.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
