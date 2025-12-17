import { useState, useEffect } from "react";
import { solveError, evaluateCode } from "../api";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Play, Sparkles, X, Terminal, Wrench, MessageSquare, ListChecks } from "lucide-react";
import ChatComponent from "./ChatComponent";

interface PracticeModeProps {
    initialCode: string;
    filename: string;
    problemStatement: string;
}

export default function PracticeMode({ initialCode, filename, problemStatement }: PracticeModeProps) {
    const [code, setCode] = useState(initialCode);
    const [output, setOutput] = useState("");
    const [status, setStatus] = useState<"IDLE" | "PASS" | "FAIL">("IDLE");

    // Tabs for the right panel
    const [activeTab, setActiveTab] = useState<"chat" | "console">("chat");

    // Reset code when prop changes
    useEffect(() => {
        setCode(initialCode);
        setStatus("IDLE");
        setOutput("");
    }, [initialCode]);

    const [isSolving, setIsSolving] = useState(false);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [solution, setSolution] = useState<string | null>(null);

    const handleEvaluate = () => {
        setIsEvaluating(true);
        setActiveTab("console"); // Switch to console to see output
        setOutput("Compiling and running tests...\n");

        evaluateCode(code, problemStatement)
            .then(data => {
                setStatus(data.status);
                setOutput(data.output + (data.feedback ? `\n\nFEEDBACK: ${data.feedback}` : ""));
                setIsEvaluating(false);
            })
            .catch(err => {
                console.error(err);
                setStatus("FAIL");
                setOutput("Error communicating with evaluation server.");
                setIsEvaluating(false);
            });
    }

    const handleFix = () => {
        setIsSolving(true);
        // We pass the current output as the "error" context for the solver
        solveError(code, output || "Fix the code based on standard best practices.")
            .then(data => {
                setSolution(data.solution);
                setIsSolving(false);
            })
            .catch(err => {
                console.error(err);
                setIsSolving(false);
            });
    };

    return (
        <div className="h-[750px] flex flex-col lg:flex-row gap-4">
            {/* LEFT PANEL: Problem Statement (25%) */}
            <div className="lg:w-1/4 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col overflow-hidden">
                <div className="p-3 bg-neutral-950 border-b border-neutral-800 flex items-center font-semibold text-sm">
                    <ListChecks className="w-4 h-4 mr-2 text-indigo-400" />
                    Task Instructions
                </div>
                <div className="p-4 overflow-auto flex-1 text-sm text-neutral-300 leading-relaxed whitespace-pre-line">
                    {problemStatement}
                </div>
            </div>

            {/* MIDDLE PANEL: Code Editor (50%) */}
            <div className="lg:w-1/2 flex flex-col gap-4">
                <div className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl flex flex-col overflow-hidden relative">
                    <div className="flex items-center justify-between px-4 py-2 bg-neutral-950 border-b border-neutral-800 text-sm">
                        <div className="flex items-center space-x-2 text-neutral-400">
                            <Code2 className="w-4 h-4" />
                            <span>{filename}</span>
                        </div>
                        {status === "PASS" && <span className="text-green-400 text-xs font-bold px-2 py-0.5 bg-green-900/30 rounded">PASS</span>}
                        {status === "FAIL" && <span className="text-red-400 text-xs font-bold px-2 py-0.5 bg-red-900/30 rounded">FAIL</span>}
                    </div>

                    <div className="flex-1 relative">
                        <textarea
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            className="absolute inset-0 w-full h-full bg-transparent p-4 font-mono text-sm leading-relaxed text-neutral-300 resize-none outline-none z-10"
                            spellCheck="false"
                        />
                    </div>
                </div>

                {/* Action Bar */}
                <div className="flex gap-2">
                    <button
                        onClick={handleEvaluate}
                        disabled={isEvaluating}
                        className="flex-1 bg-green-600 hover:bg-green-500 text-white py-3 rounded-lg font-medium shadow-lg shadow-green-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                    >
                        {isEvaluating ? <span className="animate-spin">⏳</span> : <Play className="w-4 h-4" />}
                        <span>Run & Evaluate</span>
                    </button>

                    <button
                        onClick={handleFix}
                        disabled={isSolving}
                        className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white px-4 py-3 rounded-lg font-medium transition-all flex items-center justify-center disabled:opacity-50"
                        title="Show Solution"
                    >
                        {isSolving ? <span className="animate-spin">⏳</span> : <Wrench className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* RIGHT PANEL: Chat & Console (25%) */}
            <div className="lg:w-1/4 flex flex-col bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
                {/* Tabs */}
                <div className="flex text-sm font-medium border-b border-neutral-800">
                    <button
                        onClick={() => setActiveTab("chat")}
                        className={`flex-1 py-2 flex items-center justify-center space-x-2 ${activeTab === "chat" ? "bg-neutral-800 text-white border-b-2 border-indigo-500" : "text-neutral-500 hover:text-neutral-300"}`}
                    >
                        <MessageSquare className="w-3 h-3" /> <span>Chat</span>
                    </button>
                    <button
                        onClick={() => setActiveTab("console")}
                        className={`flex-1 py-2 flex items-center justify-center space-x-2 ${activeTab === "console" ? "bg-neutral-800 text-white border-b-2 border-indigo-500" : "text-neutral-500 hover:text-neutral-300"}`}
                    >
                        <Terminal className="w-3 h-3" /> <span>Console</span>
                    </button>
                </div>

                <div className="flex-1 overflow-hidden relative">
                    {activeTab === "chat" ? (
                        <ChatComponent code={code} />
                    ) : (
                        <div className="w-full h-full bg-black p-4 font-mono text-xs overflow-auto">
                            {output ? (
                                <pre className={status === "FAIL" ? "text-red-400" : "text-green-400"}>{output}</pre>
                            ) : (
                                <div className="text-neutral-600 italic">No output yet. Run your code to see results.</div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Solution Modal */}
            <AnimatePresence>
                {solution && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    >
                        <div className="bg-neutral-900 border border-neutral-800 w-full max-w-4xl max-h-[80vh] flex flex-col rounded-2xl shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />
                            <button onClick={() => setSolution(null)} className="absolute top-4 right-4 text-neutral-500 hover:text-white"><X className="w-5 h-5" /></button>
                            <div className="p-8 pb-0 space-y-2">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center"><Wrench className="w-5 h-5" /></div>
                                    <h2 className="text-xl font-bold">Solution</h2>
                                </div>
                                <p className="text-neutral-400">Compare this with your code.</p>
                            </div>
                            <div className="p-8 flex-1 overflow-auto">
                                <div className="bg-black p-4 rounded-xl border border-neutral-800 font-mono text-sm text-green-100 whitespace-pre">
                                    {solution}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
