import React, { useState, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'

const API_BASE = 'http://localhost:4000'

interface Message {
    id: string
    question: string
    answer: string | null
    status: 'pending' | 'processing' | 'completed' | 'failed'
    error?: string | null
    createdAt: string
}

export default function AIAssistant() {
    const [isOpen, setIsOpen] = useState(false)
    const [input, setInput] = useState('')
    const [currentMessageId, setCurrentMessageId] = useState<string | null>(null)
    const queryClient = useQueryClient()
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Mutation for asking questions
    const askMutation = useMutation({
        mutationFn: async (question: string) => {
            const response = await axios.post(`${API_BASE}/api/chat/ask`, { question })
            return response.data
        },
        onSuccess: (data) => {
            setCurrentMessageId(data.messageId)
            setInput('')
        }
    })

    // Query for polling message status
    const { data: currentMessage } = useQuery<Message>({
        queryKey: ['message', currentMessageId],
        queryFn: async () => {
            if (!currentMessageId) return null
            const response = await axios.get(`${API_BASE}/api/chat/status/${currentMessageId}`)
            return response.data
        },
        enabled: !!currentMessageId,
        refetchInterval: (data) => {
            // Stop polling when completed or failed
            if (data?.status === 'completed' || data?.status === 'failed') {
                return false
            }
            return 2000 // Poll every 2 seconds
        }
    })

    // Query for conversation history
    const { data: historyData } = useQuery<{ messages: Message[] }>({
        queryKey: ['history'],
        queryFn: async () => {
            const response = await axios.get(`${API_BASE}/api/chat/history`)
            return response.data
        },
        enabled: isOpen
    })

    // Auto-scroll to latest message
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [currentMessage, historyData])

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || askMutation.isPending) return
        askMutation.mutate(input.trim())
    }

    const handleClearChat = async () => {
        if (confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
            try {
                // Call backend to delete messages from database
                await axios.delete(`${API_BASE}/api/chat/clear`, {
                    params: { userId: 'default' }
                })

                // Clear current message
                setCurrentMessageId(null)

                // Invalidate queries to refresh
                queryClient.invalidateQueries({ queryKey: ['history'] })
                queryClient.invalidateQueries({ queryKey: ['message'] })

                console.log('[AI] Chat history cleared successfully')
            } catch (error) {
                console.error('Error clearing chat:', error)
                alert('Failed to clear chat history. Please try again.')
            }
        }
    }

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit(e as any)
        }
    }

    const getStatusText = (status: string) => {
        switch (status) {
            case 'pending': return 'Queued...'
            case 'processing': return 'AI is thinking...'
            case 'completed': return 'Completed'
            case 'failed': return 'Failed'
            default: return status
        }
    }

    return (
        <>
            {/* Floating Button */}
            {!isOpen && (
                <button
                    className="ai-assistant-button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open AI Assistant"
                >
                    <span className="ai-icon">🤖</span>
                    <span className="ai-pulse"></span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="ai-assistant-window">
                    {/* Header */}
                    <div className="ai-assistant-header">
                        <div className="ai-header-content">
                            <span className="ai-header-icon">🤖</span>
                            <div>
                                <div className="ai-header-title">AI Assistant</div>
                                <div className="ai-header-subtitle">Powered by Groq (Llama 3.3 70B)</div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                className="ai-clear-button"
                                onClick={handleClearChat}
                                aria-label="Clear Chat"
                                title="Clear all chat history"
                            >
                                🗑️
                            </button>
                            <button
                                className="ai-close-button"
                                onClick={() => setIsOpen(false)}
                                aria-label="Close"
                            >
                                ✕
                            </button>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="ai-assistant-messages">
                        {/* Welcome message */}
                        {(!historyData?.messages || historyData.messages.length === 0) && !currentMessage && (
                            <div className="ai-message ai-message-assistant">
                                <div className="ai-message-avatar">🤖</div>
                                <div className="ai-message-content">
                                    Hi! I'm your AI assistant powered by Groq's Llama 3.3 70B model. Ask me anything about video processing, this platform, or any other questions!
                                </div>
                            </div>
                        )}

                        {/* History messages */}
                        {historyData?.messages.filter(m => m.status === 'completed').map((msg) => (
                            <React.Fragment key={msg.id}>
                                <div className="ai-message ai-message-user">
                                    <div className="ai-message-avatar">👤</div>
                                    <div className="ai-message-content">{msg.question}</div>
                                </div>
                                <div className="ai-message ai-message-assistant">
                                    <div className="ai-message-avatar">🤖</div>
                                    <div className="ai-message-content">{msg.answer}</div>
                                </div>
                            </React.Fragment>
                        ))}

                        {/* Current message */}
                        {currentMessage && (
                            <>
                                <div className="ai-message ai-message-user">
                                    <div className="ai-message-avatar">👤</div>
                                    <div className="ai-message-content">{currentMessage.question}</div>
                                </div>

                                {currentMessage.status === 'completed' && currentMessage.answer && (
                                    <div className="ai-message ai-message-assistant">
                                        <div className="ai-message-avatar">🤖</div>
                                        <div className="ai-message-content">{currentMessage.answer}</div>
                                    </div>
                                )}

                                {(currentMessage.status === 'pending' || currentMessage.status === 'processing') && (
                                    <div className="ai-message ai-message-assistant">
                                        <div className="ai-message-avatar">🤖</div>
                                        <div className="ai-message-content">
                                            <div className="ai-status-indicator">
                                                <div className="ai-typing-indicator">
                                                    <span></span>
                                                    <span></span>
                                                    <span></span>
                                                </div>
                                                <span className="ai-status-text">{getStatusText(currentMessage.status)}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {currentMessage.status === 'failed' && (
                                    <div className="ai-message ai-message-assistant">
                                        <div className="ai-message-avatar">🤖</div>
                                        <div className="ai-message-content ai-error">
                                            {currentMessage.answer || 'Sorry, something went wrong. Please try again.'}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <form className="ai-assistant-input" onSubmit={handleSubmit}>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Ask me anything..."
                            rows={1}
                            disabled={askMutation.isPending}
                        />
                        <button
                            type="submit"
                            disabled={!input.trim() || askMutation.isPending}
                            className="ai-send-button"
                        >
                            {askMutation.isPending ? '⏳' : '🚀'}
                        </button>
                    </form>
                </div>
            )}
        </>
    )
}
