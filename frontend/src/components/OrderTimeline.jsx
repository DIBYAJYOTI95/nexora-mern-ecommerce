import React from 'react';
import { Check, Clock, PackageCheck, Truck, MapPin, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

const stages = [
  { key: 'Processing', label: 'Order Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'Packed', label: 'Packed', icon: PackageCheck },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: MapPin },
  { key: 'Delivered', label: 'Delivered', icon: Check }
];

export default function OrderTimeline({ status, history = [] }) {
  if (status === 'Cancelled') {
    return (
      <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm flex items-center gap-3">
        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
        <div>
          <span className="font-bold block text-rose-200">Order Cancelled</span>
          <span className="text-[11px] text-slate-400">This order has been cancelled and product stock restored.</span>
        </div>
      </div>
    );
  }

  if (status === 'Return Requested') {
    return (
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs sm:text-sm flex items-center gap-3">
        <RotateCcw className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <span className="font-bold block text-amber-200">Return Request Under Review</span>
          <span className="text-[11px] text-slate-400">Your return request has been recorded. Our team is inspecting your request.</span>
        </div>
      </div>
    );
  }

  if (status === 'Returned') {
    return (
      <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs sm:text-sm flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        <div>
          <span className="font-bold block text-emerald-200">Return Completed & Refund Approved</span>
          <span className="text-[11px] text-slate-400">Item return processed. Refund has been initiated to your original payment method.</span>
        </div>
      </div>
    );
  }

  const currentIdx = stages.findIndex((s) => s.key === status);
  const activeIndex = currentIdx === -1 ? 0 : currentIdx;

  return (
    <div className="py-4">
      <div className="relative flex items-center justify-between">
        {/* Connection Line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 z-0" />
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400 z-0 transition-all duration-500"
          style={{ width: `${(activeIndex / (stages.length - 1)) * 100}%` }}
        />

        {stages.map((stage, idx) => {
          const isDone = idx <= activeIndex;
          const isCurrent = idx === activeIndex;
          const Icon = stage.icon;

          return (
            <div key={stage.key} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-brand-500 text-white ring-4 ring-brand-500/30 scale-110 shadow-lg shadow-indigo-500/50'
                    : isDone
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-slate-900 border border-slate-800 text-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <span
                className={`text-[11px] font-semibold mt-2 text-center hidden sm:block ${
                  isCurrent ? 'text-cyan-300 font-bold' : isDone ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
