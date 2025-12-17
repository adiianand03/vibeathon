import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchDays } from "../api";
import { motion } from "framer-motion";
import { Calendar, ChevronRight, CheckCircle2, Terminal, Shield } from "lucide-react";

export default function Home() {
    const [days, setDays] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDays().then((data) => {
            setDays(data);
            setLoading(false);
        });
    }, []);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <div className="space-y-16 py-8">
            {/* Hero Section */}
            <header className="relative space-y-6 text-center max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight">
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-200 to-neutral-500">
                            Prodapt
                        </span>
                        <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                            Training Assist
                        </span>
                    </h1>
                </motion.div>

                <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto leading-relaxed"
                >
                    A hands-on, interactive journey to secure your Java applications.
                    <span className="text-neutral-300 font-medium"> Diagnose code, fix vulnerabilities, and verify your skills.</span>
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-center gap-4"
                >
                    <div className="px-4 py-2 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-500 flex items-center">
                        <Terminal className="w-3 h-3 mr-2 text-green-500" />
                        v3.0.0 Interactive Mode
                    </div>
                </motion.div>
            </header>

            {/* Content Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-48 bg-neutral-900/50 rounded-2xl border border-neutral-800" />
                    ))}
                </div>
            ) : (
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {days.map((day, index) => (
                        <motion.div key={day} variants={item}>
                            <Link to={`/day/${day}`} className="block group h-full">
                                <div className="relative h-full overflow-hidden p-8 rounded-3xl bg-neutral-900/40 backdrop-blur-sm border border-neutral-800 transition-all duration-300 group-hover:border-indigo-500/30 group-hover:bg-neutral-900/60 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-indigo-900/20">

                                    {/* Gradient Blur Background */}
                                    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-gradient-to-br from-indigo-600/10 to-purple-600/10 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity" />

                                    <div className="relative z-10 flex flex-col h-full justify-between space-y-6">

                                        {/* Header */}
                                        <div className="flex items-start justify-between">
                                            <div className="p-3 bg-neutral-800/50 rounded-2xl group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-colors backdrop-blur-md">
                                                {index === 0 ? <Shield className="w-6 h-6" /> : <Calendar className="w-6 h-6" />}
                                            </div>
                                            <div className="px-3 py-1 rounded-full bg-green-900/10 border border-green-900/20 text-green-500 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity flex items-center">
                                                <CheckCircle2 className="w-3 h-3 mr-1" /> Ready
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div>
                                            <h2 className="text-2xl font-bold capitalize text-neutral-100 group-hover:text-white mb-2">
                                                {day.replace(/(\d+)/, " $1")}
                                            </h2>
                                            <p className="text-sm text-neutral-400 leading-relaxed group-hover:text-neutral-300">
                                                {index === 0 ? "Setup & Security Basics" : "Advanced Configurations"}
                                            </p>
                                        </div>

                                        {/* Footer / CTA */}
                                        <div className="pt-4 border-t border-neutral-800/50 flex items-center text-sm font-medium text-neutral-500 group-hover:text-indigo-400 transition-colors">
                                            <span>Begin Session</span>
                                            <ChevronRight className="w-4 h-4 ml-auto group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}

                    {/* Coming Soon Card (Mock) */}
                    <motion.div variants={item} className="opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        <div className="relative h-full p-8 rounded-3xl bg-neutral-900/20 border border-neutral-800 border-dashed">
                            <div className="flex flex-col h-full justify-center items-center text-center space-y-4">
                                <div className="p-3 bg-neutral-800/30 rounded-2xl">
                                    <Shield className="w-6 h-6 text-neutral-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-neutral-500">Day 4</h3>
                                    <p className="text-xs text-neutral-600">Coming Soon</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}
