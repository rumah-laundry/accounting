import { Suspense } from 'react';
import AddTransactionContent from './AddTransactionContent';

export default function AddTransactionPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-16 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-14 bg-gray-200 rounded-lg animate-pulse" />
            <div className="h-96 bg-gray-200 rounded-lg animate-pulse" />
          </div>
        }
      >
        <AddTransactionContent />
      </Suspense>
    </div>
  );
}
