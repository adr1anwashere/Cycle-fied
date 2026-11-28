import { PhotoPicker } from "@/components/PhotoPicker";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col">
      <PhotoPicker />
    </main>
  );
}
