import CopilotChat from "@/components/CopilotChat";

export default function CopilotPage() {
  return (
    <div className="h-full">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">Copilot IA</h1>
        <p className="text-slate-500 mt-1 text-sm">
          {"Ton coach LinkedIn. Il connaît ta stratégie et ton historique de posts."}
        </p>
      </div>
      <CopilotChat />
    </div>
  );
}
