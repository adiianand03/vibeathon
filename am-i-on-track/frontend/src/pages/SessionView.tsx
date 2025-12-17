import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchContent, fetchLearningContent, type Content } from "../api";
import LearningPath from "../components/LearningPath";
import QuizPath from "../components/QuizPath";
import PracticeMode from "../components/PracticeMode";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import ReactMarkdown from 'react-markdown';

export default function SessionView() {
    const { sessionId } = useParams<{ sessionId: string }>();
    // dayX_sessionY.md -> dayX_sessionY (this works if the id passed is just the filename stem)
    // Our parser returns id as filename stem.

    const [content, setContent] = useState<Content | null>(null);
    const [loading, setLoading] = useState(true);
    const [mode, setMode] = useState<"learning" | "quiz" | "practice">("learning");

    // New Feature State
    const [learningGuide, setLearningGuide] = useState<string | null>(null);
    const [generatingGuide, setGeneratingGuide] = useState(false);

    const handleGenerateGuide = () => {
        if (!sessionId) return;
        setGeneratingGuide(true);
        fetchLearningContent(`${sessionId}.md`)
            .then(data => {
                setLearningGuide(data.content);
                setGeneratingGuide(false);
            })
            .catch(err => {
                console.error(err);
                setGeneratingGuide(false);
            });
    };

    useEffect(() => {
        if (sessionId) {
            setLoading(true);
            // In our API, fetch content by filename (e.g., day1_session1.md)
            // The sessionId from DayView is "day1_session1", so we append .md
            fetchContent(`${sessionId}.md`).then(data => {
                setContent(data);
                setLoading(false);
            }).catch(err => {
                console.error(err);
                setLoading(false);
            });
        }
    }, [sessionId]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <Link
                    to={content ? `/day/${content.metadata.Day.replace(' ', '')}`.toLowerCase() : "/"}
                    className="inline-flex items-center text-sm text-neutral-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back to Session List
                </Link>

                <div className="flex bg-neutral-900 rounded-lg p-1 border border-neutral-800">
                    {(['learning', 'practice', 'quiz'] as const).map((m) => (
                        <button
                            key={m}
                            onClick={() => setMode(m)}
                            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${mode === m
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                                : "text-neutral-400 hover:text-white"
                                }`}
                        >
                            {m}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="space-y-4">
                    <div className="text-neutral-500 animate-pulse">Loading session content...</div>
                    <div className="text-xs text-neutral-600 font-mono">
                        Config: {JSON.stringify({ sessionId, mode })}
                        <br />
                        Trying to fetch: {sessionId}.md
                    </div>
                </div>
            ) : !content ? (
                <div className="text-red-400">Error loading content.</div>
            ) : (
                <>
                    {mode === "learning" && (
                        <div className="space-y-8">
                            {/* AI Learning Generator */}
                            <div className="bg-gradient-to-br from-indigo-900/20 to-purple-900/20 border border-indigo-500/30 rounded-xl p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white">
                                            <BookOpen className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold text-white">Let's Begin with Learning</h2>
                                            <p className="text-sm text-neutral-400">AI-tailored guide based on success criteria.</p>
                                        </div>
                                    </div>
                                    {!learningGuide && (
                                        <button
                                            onClick={handleGenerateGuide}
                                            disabled={generatingGuide}
                                            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center space-x-2 transition-all disabled:opacity-50"
                                        >
                                            {generatingGuide ? <span className="animate-spin">⏳</span> : <Sparkles className="w-4 h-4" />}
                                            <span>Generate Guide</span>
                                        </button>
                                    )}
                                </div>

                                {learningGuide && (
                                    <div className="bg-neutral-900/50 rounded-lg p-6 text-neutral-200">
                                        <article className="prose prose-invert prose-indigo max-w-none prose-headings:text-neutral-100 prose-p:text-neutral-300 prose-strong:text-white prose-code:text-indigo-300">
                                            <ReactMarkdown>{learningGuide}</ReactMarkdown>
                                        </article>
                                    </div>
                                )}
                            </div>

                            <LearningPath content={content} onStartQuiz={() => setMode("quiz")} />
                        </div>
                    )}
                    {mode === "quiz" && (
                        <QuizPath filename={`${sessionId}.md`} onBack={() => setMode("learning")} />
                    )}
                    {mode === "practice" && (
                        <PracticeMode
                            initialCode={content.code_context?.content || "// No code file found for this session.\n// Check the Markdown for 'Relevant Files'."}
                            filename={content.code_context?.filename || "No File"}
                            problemStatement={content.problem_statement || "Check markdown for instructions."}
                        />
                    )}
                </>
            )}
        </div>
    );
}
