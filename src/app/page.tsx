export default function Home() {
  return (
    <main className="min-h-screen bg-[#0B1020] text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 text-center">
        <p className="mb-4 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-purple-200">
          Built for students who learn together
        </p>

        <h1 className="max-w-4xl text-5xl font-bold tracking-tight md:text-7xl">
          TwinText
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-white/70 md:text-xl">
          A live lecture workspace where students take notes together, ask
          questions in real time, and leave class with a shared study guide.
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <a
            href="/dashboard"
            className="rounded-2xl bg-purple-500 px-6 py-3 font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:bg-purple-400"
          >
            Create a class space
          </a>

          <a
            href="/workspace"
            className="rounded-2xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
          >
            View demo workspace
          </a>
        </div>
      </div>
    </main>
  );
}