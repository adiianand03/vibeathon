import { type Content, type ContentMetadata } from "../api";
import { CheckCircle2, AlertCircle, Target, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

interface LearningPathProps {
    content: Content;
    onStartQuiz: () => void;
}

export default function LearningPath({ content, onStartQuiz }: LearningPathProps) {
    const { metadata, focus_on, success_looks_like } = content;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8"
        >
            {/* Header Card */}
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 border border-neutral-800 rounded-2xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <div className="relative z-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-3xl font-bold mb-2">{metadata.Topic}</h2>
                            <div className="flex items-center space-x-4 text-sm text-neutral-400">
                                <span className="bg-neutral-800 px-2 py-1 rounded border border-neutral-700">{metadata.Difficulty || "General"}</span>
                                <span>{metadata.Duration}</span>
                            </div>
                        </div>

                        <button
                            onClick={onStartQuiz}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center shadow-lg shadow-indigo-500/20"
                        >
                            Start Progress Check <ArrowRight className="ml-2 w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Focus On */}
                <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-emerald-400">
                        <CheckCircle2 className="w-5 h-5" />
                        <h3 className="font-semibold text-lg">Focus On Today</h3>
                    </div>
                    <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6 space-y-3">
                        {focus_on && focus_on.length > 0 ? (
                            focus_on.map((item, idx) => (
                                <div key={idx} className="flex items-start space-x-3 text-neutral-300">
                                    <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0" />
                                    <span>{item}</span>
                                </div>
                            ))
                        ) : (
                            <div className="text-neutral-500 italic">Core concepts extracted from the material.</div>
                        )}

                        {/* Fallback if no specific tags */}
                        {!focus_on && content.sections["Key Concepts"] && (
                            <div className="text-sm text-neutral-400 prose prose-invert max-w-none">
                                {/* Simple render if parsing failed to extract list */}
                                {content.sections["Key Concepts"].split('\n').slice(0, 5).map((l, i) => <p key={i}>{l}</p>)}
                            </div>
                        )}
                    </div>
                </div>

                {/* Ignore For Now */}
                <div className="space-y-4">
                    <div className="flex items-center space-x-2 text-amber-500">
                        <AlertCircle className="w-5 h-5" />
                        <h3 className="font-semibold text-lg">Ignore For Now</h3>
                    </div>
                    <div className="bg-neutral-900/50 border border-neutral-800 rounded-xl p-6 opacity-75">
                        {content.sections["Out of Scope"] ? (
                            <div className="text-neutral-400 text-sm whitespace-pre-line">
                                {content.sections["Out of Scope"]}
                            </div>
                        ) : (
                            <p className="text-neutral-500 italic">Everything covers core concepts today.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Success Looks Like */}
            <div className="space-y-4">
                <div className="flex items-center space-x-2 text-indigo-400">
                    <Target className="w-5 h-5" />
                    <h3 className="font-semibold text-lg">Success Looks Like</h3>
                </div>
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
                    {success_looks_like ? (
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {success_looks_like.map((obj, idx) => (
                                <li key={idx} className="flex items-start space-x-3">
                                    <span className="mt-1 w-5 h-5 flex items-center justify-center rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold ring-1 ring-indigo-500/30">
                                        {idx + 1}
                                    </span>
                                    <span className="text-neutral-300">{obj}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-neutral-500">Master the basics.</p>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
