import { useState, useEffect } from "react";
import { generateQuiz, type Quiz } from "../api";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Loader2, Award, RefreshCcw } from "lucide-react";
import clsx from "clsx";

interface QuizPathProps {
    filename: string;
    onBack: () => void;
}

export default function QuizPath({ filename, onBack }: QuizPathProps) {
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentQIndex, setCurrentQIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);

    useEffect(() => {
        generateQuiz(filename)
            .then((data) => {
                setQuiz(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, [filename]);

    const handleOptionClick = (option: string) => {
        if (isAnswered) return;
        setSelectedOption(option);
    };

    const handleSubmit = () => {
        if (!selectedOption || !quiz) return;

        const currentQ = quiz.questions[currentQIndex];
        if (selectedOption === currentQ.correct) {
            setScore(s => s + 1);
        }
        setIsAnswered(true);
    };

    const handleNext = () => {
        if (!quiz) return;
        if (currentQIndex < quiz.questions.length - 1) {
            setCurrentQIndex(curr => curr + 1);
            setSelectedOption(null);
            setIsAnswered(false);
        } else {
            setShowResult(true);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
                <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                <p className="text-neutral-400">AI is crafting your confidence check...</p>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div className="text-center py-20 text-red-400">
                Failed to load quiz. Please try again.
                <button onClick={onBack} className="block mx-auto mt-4 text-white underline">Go Back</button>
            </div>
        );
    }

    // Result View
    if (showResult) {
        const isSuccess = score >= quiz.questions.length / 2;
        return (
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-xl mx-auto text-center space-y-8 py-10"
            >
                <div className={clsx("w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6", isSuccess ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-400")}>
                    <Award className="w-12 h-12" />
                </div>

                <div>
                    <h2 className="text-3xl font-bold mb-2">{isSuccess ? "You're On Track!" : "Review Recommended"}</h2>
                    <p className="text-neutral-400">
                        You scored {score} out of {quiz.questions.length}.
                        {isSuccess ? " Your core understanding is solid." : " Some key concepts might need a second look."}
                    </p>
                </div>

                <div className="flex justify-center space-x-4">
                    <button
                        onClick={onBack}
                        className="px-6 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 transition-colors"
                    >
                        Back to Content
                    </button>
                    <button
                        onClick={() => window.location.reload()} // Simple reload to retake
                        className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center"
                    >
                        <RefreshCcw className="w-4 h-4 mr-2" /> Retake
                    </button>
                </div>
            </motion.div>
        );
    }

    const question = quiz.questions[currentQIndex];

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <div className="flex justify-between items-center text-sm text-neutral-500">
                <span>Question {currentQIndex + 1} of {quiz.questions.length}</span>
                <span>Topic Check</span>
            </div>

            <motion.div
                key={question.id}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                className="space-y-6"
            >
                <h3 className="text-2xl font-semibold leading-tight">{question.question}</h3>

                <div className="space-y-3">
                    {question.options.map((option) => {
                        const isSelected = selectedOption === option;
                        const isCorrect = option === question.correct;

                        let itemClass = "w-full text-left p-4 rounded-xl border transition-all duration-200 ";

                        if (isAnswered) {
                            if (isCorrect) itemClass += "bg-emerald-500/10 border-emerald-500/50 text-emerald-400";
                            else if (isSelected && !isCorrect) itemClass += "bg-red-500/10 border-red-500/50 text-red-400";
                            else itemClass += "bg-neutral-900 border-neutral-800 opacity-50";
                        } else {
                            if (isSelected) itemClass += "bg-indigo-500/20 border-indigo-500 text-indigo-300";
                            else itemClass += "bg-neutral-900 border-neutral-800 hover:bg-neutral-800 hover:border-neutral-600";
                        }

                        return (
                            <button
                                key={option}
                                onClick={() => handleOptionClick(option)}
                                disabled={isAnswered}
                                className={itemClass}
                            >
                                <div className="flex items-center justify-between">
                                    <span>{option}</span>
                                    {isAnswered && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-500" />}
                                    {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500" />}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {isAnswered && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-4 bg-indigo-900/20 border border-indigo-900/50 rounded-lg text-indigo-200 text-sm"
                    >
                        <strong>Why?</strong> {question.explanation}
                    </motion.div>
                )}

            </motion.div>

            <div className="pt-8 border-t border-neutral-800 flex justify-end">
                {!isAnswered ? (
                    <button
                        onClick={handleSubmit}
                        disabled={!selectedOption}
                        className="bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-500 px-8 py-3 rounded-lg font-bold transition-colors"
                    >
                        Check Answer
                    </button>
                ) : (
                    <button
                        onClick={handleNext}
                        className="bg-neutral-100 text-neutral-900 hover:bg-white px-8 py-3 rounded-lg font-bold transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    >
                        {currentQIndex < quiz.questions.length - 1 ? "Next Question" : "See Results"}
                    </button>
                )}
            </div>
        </div>
    );
}
