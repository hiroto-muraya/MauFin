import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--color-brand)] px-6 text-center text-white">
      <Image
        src="/logo-transparent.svg"
        alt=""
        width={192}
        height={192}
        preload
      />
      <h2 className="text-3xl font-semibold tracking-wide">MauFin</h2>
    </main>
  );
}
