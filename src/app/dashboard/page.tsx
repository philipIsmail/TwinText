"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Plus, LogOut, BookOpen } from "lucide-react";

type ClassItem = {
    id: string;
    name: string;
    course_code: string;
    invite_code: string;
};

export default function Dashboard() {
    const router = useRouter();

    const [classes, setClasses] = useState<ClassItem[]>([]);
    const [courseCode, setCourseCode] = useState("");
    const [className, setClassName] = useState("");
    const [inviteCode, setInviteCode] = useState("");

    useEffect(() => {
        checkUser();
        loadClasses();
    }, []);

    async function checkUser() {
        const { data } = await supabase.auth.getUser();
        if (!data.user) router.push("/login");
    }

    async function loadClasses() {
        const { data } = await supabase
            .from("classes")
            .select("*")
            .order("created_at", { ascending: false });

        if (data) setClasses(data);
    }

    async function createClass() {
        if (!courseCode.trim() || !className.trim()) return;

        const code =
            courseCode.replace(/\s+/g, "").toUpperCase() +
            Math.floor(100 + Math.random() * 900);

        await supabase.from("classes").insert({
            course_code: courseCode,
            name: className,
            invite_code: code,
        });

        setCourseCode("");
        setClassName("");
        loadClasses();
    }

    async function joinClass() {
        if (!inviteCode.trim()) return;

        const { data, error } = await supabase
            .from("classes")
            .select("*")
            .eq("invite_code", inviteCode.trim().toUpperCase())
            .single();

        if (error || !data) {
            alert("Class not found");
            return;
        }

        router.push(`/workspace/${data.id}`);
    }

    async function signOut() {
        await supabase.auth.signOut();
        router.push("/login");
    }

    return (
        <main className="min-h-screen bg-[#f7f7fb] p-8 text-slate-900">
            <div className="mx-auto max-w-6xl">
                <header className="mb-8 flex items-center justify-between">
                    <div>
                        <h1 className="text-4xl font-bold">TwinText</h1>
                        <p className="mt-2 text-slate-500">Your class workspaces</p>
                    </div>

                    <button
                        onClick={signOut}
                        className="flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white"
                    >
                        <LogOut size={18} />
                        Sign out
                    </button>
                </header>

                <div className="grid gap-6 md:grid-cols-2">
                    <section className="rounded-3xl bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-2xl font-bold">Create class</h2>

                        <div className="space-y-3">
                            <input
                                value={courseCode}
                                onChange={(e) => setCourseCode(e.target.value)}
                                placeholder="Course code, ex: CMSC 131"
                                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                            />

                            <input
                                value={className}
                                onChange={(e) => setClassName(e.target.value)}
                                placeholder="Class name, ex: Intro to Programming"
                                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                            />

                            <button
                                onClick={createClass}
                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-purple-500 px-5 py-3 font-semibold text-white"
                            >
                                <Plus size={18} />
                                Create class
                            </button>
                        </div>
                    </section>

                    <section className="rounded-3xl bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-2xl font-bold">Join class</h2>

                        <div className="space-y-3">
                            <input
                                value={inviteCode}
                                onChange={(e) => setInviteCode(e.target.value)}
                                placeholder="Invite code, ex: BIO101"
                                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none"
                            />

                            <button
                                onClick={joinClass}
                                className="w-full rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white"
                            >
                                Join class
                            </button>
                        </div>
                    </section>
                </div>

                <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm">
                    <h2 className="mb-5 text-2xl font-bold">Available classes</h2>

                    <div className="grid gap-4 md:grid-cols-3">
                        {classes.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => router.push(`/workspace/${item.id}`)}
                                className="rounded-3xl border border-slate-200 p-5 text-left transition hover:border-purple-300 hover:bg-purple-50"
                            >
                                <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-purple-100 text-purple-600">
                                    <BookOpen />
                                </div>

                                <p className="text-xl font-bold">{item.course_code}</p>
                                <p className="mt-1 text-slate-500">{item.name}</p>
                                <p className="mt-4 text-sm text-purple-600">
                                    Code: {item.invite_code}
                                </p>
                            </button>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}