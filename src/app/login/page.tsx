"use client";

import { supabase } from "@/lib/supabase";

export default function LoginPage() {
    async function signInWithGoogle() {
        const redirectUrl = `${window.location.origin}/dashboard`;

        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: redirectUrl,
            },
        });
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[#080b1a] text-white">
            <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl">
                <h1 className="text-4xl font-bold">TwinText</h1>

                <p className="mt-3 text-white/60">
                    Sign in to join your class workspace.
                </p>

                <button
                    onClick={signInWithGoogle}
                    className="mt-8 w-full rounded-2xl bg-purple-500 px-5 py-4 font-semibold text-white hover:bg-purple-400"
                >
                    Continue with Google
                </button>
            </div>
        </main>
    );
}