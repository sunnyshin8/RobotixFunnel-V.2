"use client"

import React, { useState, useRef, useEffect, useCallback } from "react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/* ─────────────────────────────────────────────────────────────────────────────
   Types
   ───────────────────────────────────────────────────────────────────────── */

type ProductCard = {
    id: string
    title: string
    handle: string
    thumbnail: string | null
    price: string | null
    currency: string
}

type Message = {
    id: string
    role: "user" | "assistant"
    content: string
    products?: ProductCard[]
    timestamp: Date
}

/* ─────────────────────────────────────────────────────────────────────────────
   Constants
   ───────────────────────────────────────────────────────────────────────── */

const AI_CHAT_URL =
    process.env.NEXT_PUBLIC_AI_CHAT_URL || "http://localhost:5050"

const GREETING_MESSAGE: Message = {
    id: "greeting",
    role: "assistant",
    content:
        "Hey there! 👋 I'm your AI shopping assistant. Tell me what you're looking for and I'll help you find the perfect product!",
    timestamp: new Date(),
}

const SUGGESTIONS = [
    "Show me antennas",
    "Best radios",
    "Smart home devices",
    "Surveillance cameras",
]

/* ─────────────────────────────────────────────────────────────────────────────
   Component
   ───────────────────────────────────────────────────────────────────────── */

export default function AiChatBox() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([GREETING_MESSAGE])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // Auto-scroll to latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, isLoading])

    // Focus input when panel opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 300)
        }
    }, [isOpen])

    const sendMessage = useCallback(
        async (text?: string) => {
            const msg = (text || input).trim()
            if (!msg || isLoading) return

            const userMsg: Message = {
                id: `user-${Date.now()}`,
                role: "user",
                content: msg,
                timestamp: new Date(),
            }

            setMessages((prev) => [...prev, userMsg])
            setInput("")
            setIsLoading(true)

            try {
                const res = await fetch(`${AI_CHAT_URL}/chat`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        message: msg,
                        history: messages.slice(-6).map((m) => ({
                            role: m.role,
                            content: m.content,
                        })),
                    }),
                })

                if (!res.ok) throw new Error("Chat service unavailable")

                const data = await res.json()

                const assistantMsg: Message = {
                    id: `ai-${Date.now()}`,
                    role: "assistant",
                    content: data.response,
                    products: data.products || [],
                    timestamp: new Date(),
                }

                setMessages((prev) => [...prev, assistantMsg])
            } catch (err) {
                setMessages((prev) => [
                    ...prev,
                    {
                        id: `err-${Date.now()}`,
                        role: "assistant",
                        content:
                            "Oops! I'm having trouble connecting right now. Please try again in a moment.",
                        timestamp: new Date(),
                    },
                ])
            } finally {
                setIsLoading(false)
            }
        },
        [input, isLoading, messages]
    )

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <>
            {/* ── Floating Chat Bubble ──────────────────────────────────────── */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className="ai-chat-bubble"
                aria-label="Open AI Chat"
            >
                {isOpen ? (
                    /* Close icon */
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                ) : (
                    /* Chat icon */
                    <svg
                        width="26"
                        height="26"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        <circle cx="9" cy="10" r="1" fill="currentColor" />
                        <circle cx="12" cy="10" r="1" fill="currentColor" />
                        <circle cx="15" cy="10" r="1" fill="currentColor" />
                    </svg>
                )}

                {/* Pulse ring */}
                {!isOpen && <span className="ai-chat-bubble-ring" />}
            </button>

            {/* ── Chat Panel ────────────────────────────────────────────────── */}
            {isOpen && (
                <div className="ai-chat-panel">
                    {/* Header */}
                    <div className="ai-chat-header">
                        <div className="flex items-center gap-3">
                            <div className="ai-chat-avatar">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" />
                                    <path d="M6 10v1a6 6 0 0 0 12 0v-1" />
                                    <path d="M12 18v4" />
                                    <path d="M8 22h8" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-white">
                                    AI Shopping Assistant
                                </h3>
                                <span className="text-[10px] text-emerald-300 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                                    Online — Powered by Gemini
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-all text-white/70 hover:text-white"
                        >
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </button>
                    </div>

                    {/* Messages */}
                    <div className="ai-chat-messages">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`ai-chat-msg ${msg.role === "user" ? "ai-chat-msg-user" : "ai-chat-msg-ai"
                                    }`}
                            >
                                <div
                                    className={`ai-chat-msg-bubble ${msg.role === "user"
                                            ? "ai-chat-msg-bubble-user"
                                            : "ai-chat-msg-bubble-ai"
                                        }`}
                                >
                                    {msg.content}
                                </div>

                                {/* Product cards */}
                                {msg.products && msg.products.length > 0 && (
                                    <div className="ai-chat-products">
                                        {msg.products.map((product) => (
                                            <LocalizedClientLink
                                                key={product.id}
                                                href={`/products/${product.handle}`}
                                                className="ai-chat-product-card"
                                            >
                                                {product.thumbnail ? (
                                                    <img
                                                        src={product.thumbnail}
                                                        alt={product.title}
                                                        className="ai-chat-product-img"
                                                    />
                                                ) : (
                                                    <div className="ai-chat-product-img-placeholder">
                                                        <svg
                                                            width="20"
                                                            height="20"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="1.5"
                                                        >
                                                            <rect
                                                                x="3"
                                                                y="3"
                                                                width="18"
                                                                height="18"
                                                                rx="2"
                                                            />
                                                            <circle cx="8.5" cy="8.5" r="1.5" />
                                                            <polyline points="21 15 16 10 5 21" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <div className="ai-chat-product-info">
                                                    <span className="ai-chat-product-title">
                                                        {product.title}
                                                    </span>
                                                    {product.price && (
                                                        <span className="ai-chat-product-price">
                                                            {product.price} {product.currency}
                                                        </span>
                                                    )}
                                                </div>
                                                <svg
                                                    className="ai-chat-product-arrow"
                                                    width="14"
                                                    height="14"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                >
                                                    <polyline points="9 18 15 12 9 6" />
                                                </svg>
                                            </LocalizedClientLink>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Typing indicator */}
                        {isLoading && (
                            <div className="ai-chat-msg ai-chat-msg-ai">
                                <div className="ai-chat-msg-bubble ai-chat-msg-bubble-ai">
                                    <div className="ai-chat-typing">
                                        <span />
                                        <span />
                                        <span />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Quick suggestions (only if just greeting) */}
                    {messages.length <= 1 && (
                        <div className="ai-chat-suggestions">
                            {SUGGESTIONS.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => sendMessage(s)}
                                    className="ai-chat-suggestion-btn"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Input */}
                    <div className="ai-chat-input-bar">
                        <input
                            ref={inputRef}
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything about products..."
                            className="ai-chat-input"
                            disabled={isLoading}
                        />
                        <button
                            onClick={() => sendMessage()}
                            disabled={isLoading || !input.trim()}
                            className="ai-chat-send-btn"
                        >
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
