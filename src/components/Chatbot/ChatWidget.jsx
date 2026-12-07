// src/components/Chatbot/ChatWidget.jsx
import React, { useState } from 'react';
import { MessageSquare, X } from 'lucide-react';
import ChatInterface from './ChatInterface';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {isOpen && (
        <div
          className="fixed z-40 bottom-20 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[410px] h-[72vh] max-h-[580px] bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col"
          role="dialog"
          aria-label="Guruvela Assistant Chat"
        >
          <ChatInterface compact />
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close Assistant Chat' : 'Open Assistant Chat'}
        aria-expanded={isOpen}
        className="fixed z-40 bottom-5 right-5 w-12 h-12 rounded-xl bg-primary text-white shadow-lg hover:bg-primary-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary transition-colors flex items-center justify-center"
      >
        {isOpen ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
