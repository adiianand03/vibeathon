import { useState, useRef, useEffect } from "react";
import { Send, User, Sparkles } from "lucide-react";
import { type ChatMessage, chatWithCoach } from "../api";

interface ChatComponentProps {
    code: string;
}

export default function ChatComponent({ code }: ChatComponentProps) {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: "assistant", content: "Hi! I'm here to help. Ask me anything about the task or your code." }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg: ChatMessage = { role: "user", content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            // Keep recent history context 
            const recentHistory = [...messages, userMsg];
            const response = await chatWithCoach(recentHistory, code);

            setMessages(prev => [...prev, { role: "assistant", content: response.message }]);
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: "assistant", content: "Sorry, I had trouble connecting. Please try again." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
            <div className="p-3 border-b border-neutral-800 flex items-center bg-neutral-950">
                <Sparkles className="w-4 h-4 text-indigo-400 mr-2" />
                <span className="font-semibold text-sm">AI Coach</span>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-auto p-4 space-y-4">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-lg p-3 text-sm ${m.role === 'user'
                            ? 'bg-indigo-600 text-white rounded-br-none'
                            : 'bg-neutral-800 text-neutral-200 rounded-bl-none border border-neutral-700'
                            }`}>
                            {m.content}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-neutral-800 rounded-lg p-3 rounded-bl-none border border-neutral-700">
                            <span className="animate-pulse">Typing...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-3 bg-neutral-950 border-t border-neutral-800">
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="Ask for a hint..."
                        className="flex-1 bg-neutral-900 border border-neutral-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
                        disabled={loading}
                    />
                    <button
                        onClick={handleSend}
                        disabled={loading || !input.trim()}
                        className="p-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
