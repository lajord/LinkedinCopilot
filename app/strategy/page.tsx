import ContextDocumentsPanel from '@/components/ContextDocumentsPanel';

export default function ContextPage() {
  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-2xl font-bold text-slate-900'>Context</h1>
        <p className='text-sm text-slate-500 mt-1'>
          Ajoute ici les informations que Jarvis doit comprendre et relier entre
          elles.
        </p>
      </div>

      <ContextDocumentsPanel />
    </div>
  );
}
