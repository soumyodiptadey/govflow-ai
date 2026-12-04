import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Headphones,
  MessageSquarePlus,
  Send,
  Sparkles,
} from 'lucide-react';
import { useCivic } from '../context/CivicContext';
import { createSupportTicketRef, generateWapaSupportResponse } from '../utils/wapaSupport';

interface WapaMessage {
  id: string;
  sender: 'wapa' | 'user';
  text: string;
  actionLink?: { label: string; to: string };
  switchToTicket?: boolean;
  quickReplies?: string[];
}

interface WapaSupportAssistantProps {
  externalPrompt?: { id: number; text: string } | null;
}

const DEFAULT_QUICK_TOPICS = [
  'How do I verify my identity & upload a profile photo?',
  'Check status of GOV-2026-DRV-1042',
  'Google login or Phone OTP help',
  'Official .gov.in portal & INR fees',
];

export function WapaSupportAssistant({ externalPrompt }: WapaSupportAssistantProps) {
  const { services, applications, authUser, isAuthenticated } = useCivic();
  const [activeTab, setActiveTab] = useState<'chat' | 'ticket'>('chat');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<WapaMessage[]>([
    {
      id: 'wapa-welcome',
      sender: 'wapa',
      text: `Hi${authUser?.fullName ? ` ${authUser.fullName.split(' ')[0]}` : ''}! I'm WAPA, your GovFlow Ai Support Assistant. Ask me about tracking applications, INR service fees, .gov.in portal links, Google/OTP sign-in, or raise a support ticket anytime.`,
      quickReplies: DEFAULT_QUICK_TOPICS,
    },
  ]);

  const [ticketName, setTicketName] = useState(authUser?.fullName || '');
  const [ticketContact, setTicketContact] = useState(authUser?.email || authUser?.phone || '');
  const [ticketTopic, setTicketTopic] = useState('Account & Login');
  const [ticketRef, setTicketRef] = useState('');
  const [ticketDetails, setTicketDetails] = useState('');
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<{
    id: string;
    topic: string;
    contact: string;
  } | null>(null);

  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthenticated && authUser) {
      setTicketName((prev) => prev || authUser.fullName);
      setTicketContact((prev) => prev || authUser.email || authUser.phone || '');
    }
  }, [authUser, isAuthenticated]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [messages, activeTab]);

  const sendQuery = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const reply = generateWapaSupportResponse(trimmed, services, applications);
    const userMsg: WapaMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const wapaMsg: WapaMessage = {
      id: `wapa-${Date.now() + 1}`,
      sender: 'wapa',
      text: reply.text,
      actionLink: reply.actionLink,
      switchToTicket: reply.switchToTicket,
      quickReplies: reply.quickReplies,
    };

    setActiveTab('chat');
    setMessages((prev) => [...prev, userMsg, wapaMsg]);
    setInput('');
  };

  useEffect(() => {
    if (externalPrompt?.text) {
      sendQuery(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.id]);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(input);
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketName.trim() || !ticketContact.trim() || ticketDetails.trim().length < 8) {
      setTicketError('Please enter your name, email or mobile number, and brief issue details.');
      return;
    }
    setTicketError(null);
    const id = createSupportTicketRef();
    setSubmittedTicket({
      id,
      topic: ticketTopic,
      contact: ticketContact.trim(),
    });
    setTicketDetails('');
    setTicketRef('');
  };

  return (
    <div className="civic-card overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E6EBED] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729]/70 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl btn-teal flex items-center justify-center shadow-xs shrink-0">
            <Bot className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                WAPA Support Assistant
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E6F7F5] text-[#0F6D63] dark:bg-[#20B8A9]/18 dark:text-[#58D6C7]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#20B8A9]" aria-hidden="true" />
                Online
              </span>
            </div>
            <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
              Instant civic helpdesk &amp; human ticket routing
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="WAPA Support views"
          className="inline-flex items-center p-1 rounded-xl bg-[#EEF2F4] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'chat'
                ? 'bg-white dark:bg-[#323D40] text-[#0F6D63] dark:text-[#6CE0D2] shadow-xs'
                : 'text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
            }`}
          >
            Ask WAPA
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ticket'}
            onClick={() => setActiveTab('ticket')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'ticket'
                ? 'bg-white dark:bg-[#323D40] text-[#0F6D63] dark:text-[#6CE0D2] shadow-xs'
                : 'text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
            }`}
          >
            Raise Ticket
          </button>
        </div>
      </div>

      {/* Tab Body */}
      {activeTab === 'chat' ? (
        <div className="flex flex-col">
          <div
            ref={feedRef}
            className="h-[340px] overflow-y-auto px-5 py-4 space-y-4 bg-white dark:bg-[#252E30]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#20B8A9] text-white rounded-br-md'
                      : 'bg-[#F5F7F8] dark:bg-[#2B3436] text-[#263238] dark:text-[#F3F7F7] border border-[#E6EBED] dark:border-[#384447] rounded-bl-md'
                  }`}
                >
                  {msg.sender === 'wapa' && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0F6D63] dark:text-[#58D6C7] mb-1">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>WAPA Assistant</span>
                    </div>
                  )}
                  <p>{msg.text}</p>

                  {msg.sender === 'wapa' && (msg.actionLink || msg.switchToTicket) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {msg.actionLink && (
                        <Link
                          to={msg.actionLink.to}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold btn-soft-teal"
                        >
                          <span>{msg.actionLink.label}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      )}
                      {msg.switchToTicket && (
                        <button
                          type="button"
                          onClick={() => setActiveTab('ticket')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold btn-teal"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open Support Ticket Form</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {msg.sender === 'wapa' && msg.quickReplies && msg.quickReplies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                    {msg.quickReplies.map((reply) => (
                      <button
                        key={reply}
                        type="button"
                        onClick={() => sendQuery(reply)}
                        className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F5F7F8] dark:bg-[#202729] text-[#0F6D63] dark:text-[#58D6C7] border border-[#DCE4E7] dark:border-[#384447] hover:bg-[#E6F7F5] dark:hover:bg-[#20B8A9]/15"
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleChatSubmit}
            className="p-3.5 border-t border-[#E6EBED] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729]/60 flex items-center gap-2"
          >
            <label htmlFor="wapa-support-input" className="sr-only">
              Ask WAPA Support Assistant a question
            </label>
            <input
              id="wapa-support-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask WAPA about applications, OTP login, fees, or documents…"
              className="flex-1 min-w-0 rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-white dark:bg-[#252E30] px-3.5 py-2.5 text-sm text-[#263238] dark:text-[#F3F7F7] placeholder:text-[#78858B] dark:placeholder:text-[#8E9CA2] focus:outline-none focus:border-[#20B8A9]"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message to WAPA Support Assistant"
              className="btn-teal px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <span>Ask</span>
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      ) : (
        <div className="p-5 sm:p-6 bg-white dark:bg-[#252E30]">
          {submittedTicket ? (
            <div className="rounded-2xl border border-[#CBECE7] dark:border-[#20B8A9]/30 bg-[#F6FBFA] dark:bg-[#202729] p-6 text-center space-y-3">
              <div className="w-11 h-11 rounded-full bg-[#E6F7F5] dark:bg-[#20B8A9]/20 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="text-xs font-mono font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
                Ticket {submittedTicket.id}
              </p>
              <h4 className="font-display text-lg font-bold text-[#263238] dark:text-[#F3F7F7]">
                Support request logged with WAPA Helpdesk
              </h4>
              <p className="text-sm text-[#5C6B73] dark:text-[#A3B1B6] max-w-md mx-auto">
                Category: <span className="font-semibold text-[#263238] dark:text-[#F3F7F7]">{submittedTicket.topic}</span>.
                Follow-up updates will reference{' '}
                <span className="font-mono text-xs">{submittedTicket.contact}</span>.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setSubmittedTicket(null)}
                  className="btn-soft-teal px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Log Another Request
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Headphones className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to WAPA Chat</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleTicketSubmit} className="space-y-3.5">
              {ticketError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  {ticketError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="wapa-ticket-name"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#F3F7F7] mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="wapa-ticket-name"
                    type="text"
                    value={ticketName}
                    onChange={(e) => setTicketName(e.target.value)}
                    placeholder="Soumyadipta Dey"
                    className="w-full rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729] px-3 py-2 text-sm text-[#263238] dark:text-[#F3F7F7] focus:outline-none focus:border-[#20B8A9]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="wapa-ticket-contact"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#F3F7F7] mb-1"
                  >
                    Email or Mobile Number
                  </label>
                  <input
                    id="wapa-ticket-contact"
                    type="text"
                    value={ticketContact}
                    onChange={(e) => setTicketContact(e.target.value)}
                    placeholder="you@example.com or +919876543210"
                    className="w-full rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729] px-3 py-2 text-sm text-[#263238] dark:text-[#F3F7F7] focus:outline-none focus:border-[#20B8A9]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="wapa-ticket-topic"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#F3F7F7] mb-1"
                  >
                    Support Category
                  </label>
                  <select
                    id="wapa-ticket-topic"
                    value={ticketTopic}
                    onChange={(e) => setTicketTopic(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729] px-3 py-2 text-sm text-[#263238] dark:text-[#F3F7F7] focus:outline-none focus:border-[#20B8A9]"
                  >
                    <option>Account &amp; Login</option>
                    <option>Application Status</option>
                    <option>Document Vault &amp; KYC</option>
                    <option>INR Fees &amp; Official Portals</option>
                    <option>Technical Issue / Bug</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="wapa-ticket-ref"
                    className="block text-xs font-semibold text-[#263238] dark:text-[#F3F7F7] mb-1"
                  >
                    Application ID (Optional)
                  </label>
                  <input
                    id="wapa-ticket-ref"
                    type="text"
                    value={ticketRef}
                    onChange={(e) => setTicketRef(e.target.value)}
                    placeholder="GOV-2026-DRV-1042"
                    className="w-full rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729] px-3 py-2 text-sm text-[#263238] dark:text-[#F3F7F7] focus:outline-none focus:border-[#20B8A9]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="wapa-ticket-details"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#F3F7F7] mb-1"
                >
                  How can WAPA &amp; our support team help?
                </label>
                <textarea
                  id="wapa-ticket-details"
                  rows={3}
                  value={ticketDetails}
                  onChange={(e) => setTicketDetails(e.target.value)}
                  placeholder="Describe what you need help with…"
                  className="w-full rounded-xl border border-[#DCE4E7] dark:border-[#384447] bg-[#F9FBFC] dark:bg-[#202729] px-3 py-2 text-sm text-[#263238] dark:text-[#F3F7F7] focus:outline-none focus:border-[#20B8A9]"
                />
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <p className="text-[11px] text-[#5C6B73] dark:text-[#A3B1B6]">
                  Typical human review SLA: within 24 hours
                </p>
                <button
                  type="submit"
                  className="btn-teal px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                  <span>Submit Ticket</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
