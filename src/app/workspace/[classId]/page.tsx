"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import {
    Bell,
    BookOpen,
    Bot,
    ChevronDown,
    FileText,
    Image,
    Lock,
    LogOut,
    MessageCircle,
    MoreHorizontal,
    Paperclip,
    Search,
    Send,
    Sparkles,
    Users,
} from "lucide-react";

type Message = {
    id: string;
    class_id: string;
    name: string;
    content: string;
    created_at: string;
};

type Note = {
    id: string;
    class_id: string;
    title: string;
    content: string;
    updated_at: string;
};

type ClassData = {
    id: string;
    name: string;
    course_code: string;
    invite_code: string;
};

export default function Workspace() {
    const params = useParams();
    const router = useRouter();

    const classId = params.classId as string;

    const [user, setUser] = useState<User | null>(null);
    const [loadingUser, setLoadingUser] = useState(true);

    const [classData, setClassData] = useState<ClassData | null>(null);

    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");

    const [note, setNote] = useState<Note | null>(null);
    const [noteContent, setNoteContent] = useState("");
    const [saveStatus, setSaveStatus] = useState("Saved");

    const [aiSummary, setAiSummary] = useState("");
    const [isSummarizing, setIsSummarizing] = useState(false);

    const displayName =
        user?.user_metadata?.full_name ||
        user?.user_metadata?.name ||
        user?.email?.split("@")[0] ||
        "Student";

    const avatarUrl = user?.user_metadata?.avatar_url;

    useEffect(() => {
        async function getUser() {
            const { data } = await supabase.auth.getUser();

            if (!data.user) {
                router.push("/login");
                return;
            }

            setUser(data.user);
            setLoadingUser(false);
        }

        getUser();
    }, [router]);

    useEffect(() => {
        if (!classId || !user) return;

        loadClass();
        loadMessages();
        loadNote();

        const messagesChannel = supabase
            .channel(`messages-${classId}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "messages",
                    filter: `class_id=eq.${classId}`,
                },
                (payload) => {
                    setMessages((current) => [...current, payload.new as Message]);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(messagesChannel);
        };
    }, [classId, user]);

    useEffect(() => {
        if (!note || !classId) return;

        setSaveStatus("Saving...");

        const timeout = setTimeout(async () => {
            const { error } = await supabase
                .from("notes")
                .update({
                    content: noteContent,
                    updated_at: new Date().toISOString(),
                })
                .eq("class_id", classId);

            if (error) {
                setSaveStatus("Save failed");
            } else {
                setSaveStatus("Saved");
            }
        }, 700);

        return () => clearTimeout(timeout);
    }, [noteContent, note, classId]);

    async function loadClass() {
        const { data } = await supabase
            .from("classes")
            .select("*")
            .eq("id", classId)
            .single();

        if (data) setClassData(data);
    }

    async function loadMessages() {
        const { data } = await supabase
            .from("messages")
            .select("*")
            .eq("class_id", classId)
            .order("created_at", { ascending: true });

        if (data) setMessages(data);
    }

    async function loadNote() {
        let { data } = await supabase
            .from("notes")
            .select("*")
            .eq("class_id", classId)
            .single();

        if (!data) {
            const created = await supabase
                .from("notes")
                .insert({
                    class_id: classId,
                    title: "New Lecture Notes",
                    content: "",
                })
                .select()
                .single();

            data = created.data;
        }

        if (data) {
            setNote(data);
            setNoteContent(data.content);
        }
    }

    async function sendMessage() {
        const messageToSend = newMessage.trim();
        if (!messageToSend) return;

        await supabase.from("messages").insert({
            class_id: classId,
            name: displayName,
            content: messageToSend,
        });

        setNewMessage("");
    }

    async function generateSummary() {
        if (!noteContent.trim()) {
            alert("Add some notes first.");
            return;
        }

        setIsSummarizing(true);

        try {
            const res = await fetch("/api/summarize", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    notes: noteContent,
                }),
            });

            const data = await res.json();

            if (data.summary) {
                setAiSummary(data.summary);
            } else {
                alert(data.error || "Failed to summarize.");
            }
        } catch (error) {
            console.error(error);
            alert("Something went wrong.");
        }

        setIsSummarizing(false);
    }

    async function signOut() {
        await supabase.auth.signOut();
        router.push("/login");
    }

    if (loadingUser) {
        return (
            <main className="grid min-h-screen place-items-center bg-[#080b1a] text-white">
                Loading TwinText...
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-[#f7f7fb] text-slate-900">
            <div className="flex min-h-screen">
                <aside className="flex w-[270px] flex-col bg-[#080b1a] p-5 text-white">
                    <h1 className="text-4xl font-bold">TwinText</h1>

                    <button
                        onClick={() => router.push("/dashboard")}
                        className="mt-6 rounded-2xl bg-purple-500 px-5 py-4 font-semibold"
                    >
                        Back to Dashboard
                    </button>

                    <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
                        <div className="flex items-center gap-3">
                            {avatarUrl ? (
                                <img
                                    src={avatarUrl}
                                    className="h-11 w-11 rounded-full object-cover"
                                />
                            ) : (
                                <div className="grid h-11 w-11 place-items-center rounded-full bg-purple-200 text-purple-700">
                                    {displayName[0]}
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">{displayName}</p>
                                <p className="text-sm text-green-400">● Online</p>
                            </div>

                            <button onClick={signOut}>
                                <LogOut size={18} />
                            </button>
                        </div>
                    </div>
                </aside>

                <section className="flex-1 px-6 py-5">
                    <header className="mb-6 flex items-center justify-between rounded-3xl bg-white px-6 py-5 shadow-sm">
                        <div className="flex items-center gap-4">
                            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-purple-100 text-purple-600">
                                <BookOpen />
                            </div>

                            <div>
                                <div className="flex items-center gap-2">
                                    <h2 className="text-2xl font-bold">
                                        {classData?.course_code}
                                    </h2>

                                    <Lock size={16} className="text-slate-400" />
                                </div>

                                <p className="text-slate-500">{classData?.name}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <Search className="text-slate-400" />
                            <Bell className="text-slate-400" />

                            <button
                                onClick={() => {
                                    const inviteText = `Join my TwinText class ${classData?.course_code} with code: ${classData?.invite_code}`;
                                    navigator.clipboard.writeText(inviteText);
                                    alert("Invite copied!");
                                }}
                                className="rounded-2xl bg-purple-500 px-5 py-3 font-semibold text-white"
                            >
                                Invite
                            </button>
                        </div>
                    </header>

                    <div className="mb-4 flex items-center gap-8 border-b border-slate-200 px-4">
                        {[
                            ["Notes", FileText],
                            ["Chat", MessageCircle],
                            ["Resources", Paperclip],
                            ["People", Users],
                        ].map(([label, Icon]: any, index) => (
                            <button
                                key={label}
                                className={`flex items-center gap-2 border-b-2 px-2 py-4 text-sm font-medium ${index === 0
                                        ? "border-purple-500 text-purple-600"
                                        : "border-transparent text-slate-500"
                                    }`}
                            >
                                <Icon size={16} />
                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="rounded-3xl bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h3 className="text-2xl font-bold">
                                    {note?.title || "Lecture Notes"}
                                </h3>

                                <p className="text-slate-500">
                                    Invite Code: {classData?.invite_code}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={generateSummary}
                                    disabled={isSummarizing}
                                    className="flex items-center gap-2 rounded-xl bg-purple-500 px-5 py-3 font-semibold text-white disabled:opacity-60"
                                >
                                    <Sparkles size={18} />
                                    {isSummarizing ? "Summarizing..." : "AI Summary"}
                                </button>

                                <button className="rounded-xl bg-slate-100 p-3">
                                    <MoreHorizontal />
                                </button>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                            <div className="flex items-center gap-5 border-b border-slate-200 px-5 py-3 text-slate-500">
                                <span>↶</span>
                                <span>↷</span>
                                <span>H1</span>
                                <span>H2</span>
                                <span>B</span>
                                <span className="italic">I</span>
                                <span>U</span>
                                <Image size={18} />
                            </div>

                            <div className="relative min-h-[590px] p-8">
                                <textarea
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                    className="min-h-[540px] w-full resize-none rounded-2xl border border-transparent bg-transparent p-4 text-[17px] leading-8 outline-none focus:border-purple-200 focus:bg-purple-50/20"
                                    placeholder="Start taking notes..."
                                />
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
                                <span>Everyone can edit</span>
                                <span>✓ {saveStatus}</span>
                            </div>
                        </div>

                        {aiSummary && (
                            <div className="mt-6 rounded-3xl border border-purple-200 bg-purple-50 p-6">
                                <h4 className="mb-3 text-xl font-bold text-purple-700">
                                    AI Study Summary
                                </h4>

                                <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-slate-700">
                                    {aiSummary}
                                </pre>
                            </div>
                        )}
                    </div>
                </section>

                <aside className="w-[400px] p-5">
                    <div className="h-full rounded-3xl bg-white p-5 shadow-sm">
                        <div className="mb-6">
                            <div className="flex items-center gap-2">
                                <Bot className="text-slate-500" />
                                <h3 className="text-2xl font-bold">Class Chat</h3>
                                <ChevronDown size={18} />
                            </div>

                            <p className="mt-1 text-sm text-green-600">
                                {messages.length} messages
                            </p>
                        </div>

                        <div className="mb-5 grid grid-cols-3 border-b border-slate-200 text-sm">
                            <button className="border-b-2 border-purple-500 py-3 font-semibold text-purple-600">
                                Chat
                            </button>

                            <button className="py-3 text-slate-500">Questions</button>

                            <button className="py-3 text-slate-500">Polls</button>
                        </div>

                        <div className="space-y-5">
                            {messages.map((message, index) => (
                                <ChatMessage
                                    key={`${message.id}-${index}`}
                                    name={message.name}
                                    time={new Date(message.created_at).toLocaleTimeString([], {
                                        hour: "numeric",
                                        minute: "2-digit",
                                    })}
                                    text={message.content}
                                    active={message.name === displayName}
                                />
                            ))}
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                sendMessage();
                            }}
                            className="mt-7 flex items-center gap-2 rounded-2xl border border-slate-200 p-2"
                        >
                            <input
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Message class chat..."
                                className="flex-1 px-3 py-3 outline-none"
                            />

                            <button
                                type="submit"
                                className="grid h-11 w-11 place-items-center rounded-xl bg-purple-500 text-white"
                            >
                                <Send size={18} />
                            </button>
                        </form>
                    </div>
                </aside>
            </div>
        </main>
    );
}

function ChatMessage({
    name,
    time,
    text,
    active = false,
}: {
    name: string;
    time: string;
    text: string;
    active?: boolean;
}) {
    return (
        <div
            className={`flex gap-3 ${active ? "rounded-2xl bg-purple-50 p-4" : ""
                }`}
        >
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-slate-200 font-semibold text-slate-600">
                {name[0]}
            </div>

            <div>
                <div className="flex items-center gap-2">
                    <p className="font-semibold">{name}</p>

                    <p className="text-xs text-slate-400">{time}</p>
                </div>

                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                    {text}
                </p>
            </div>
        </div>
    );
}