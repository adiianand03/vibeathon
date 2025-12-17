import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchSessions, type Session } from "../api";
import { motion } from "framer-motion";
import { Clock, BookOpen, ChevronRight, ArrowLeft } from "lucide-react";

export default function DayView() {
    const { dayId } = useParams<{ dayId: string }>();
    const [sessions, setSessions] = useState<Session[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (dayId) {
            fetchSessions(dayId).then((data) => {
                setSessions(data);
                setLoading(false);
            });
        }
    }, [dayId]);

    return (
        <div className="space-y-8">
            <Link to="/" className="inline-flex items-center text-sm text-neutral-400 hover:text-white transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
            </Link>

            <div className="space-y-2">
                <h1 className="text-3xl font-bold capitalize">{dayId?.replace(/(\d+)/, " $1")} <span className="text-neutral-600">Overview</span></h1>
                <p className="text-neutral-400">Select a session to check your understanding.</p>
            </div>

            {loading ? (
                <div className="text-neutral-500 animate-pulse">Loading sessions...</div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {sessions.map((session, index) => (
                        <motion.div
                            key={session.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Link to={`/session/${session.id}`} className="block group">
                                <div className="flex items-center justify-between p-6 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 transition-all hover:bg-neutral-900/80">
                                    <div className="flex items-center space-x-6">
                                        <div className="p-4 rounded-full bg-neutral-800/50 text-neutral-400 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors">
                                            <BookOpen className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold group-hover:text-indigo-300 transition-colors">{session.title}</h3>
                                            <div className="flex items-center text-sm text-neutral-500 mt-1 space-x-4">
                                                <span className="flex items-center"><Clock className="w-3 h-3 mr-1" /> {session.duration}</span>
                                                <span className="px-2 py-0.5 rounded text-xs bg-neutral-800 border border-neutral-700">Core Concept</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pr-4">
                                        <ChevronRight className="w-5 h-5 text-neutral-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
