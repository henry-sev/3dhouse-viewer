import { Info } from 'lucide-react';

export function DemoNotice() {
  return (
    <div className="demo-notice" role="note">
      <Info size={18} />
      <span>当前小区、价格、户型和装修效果均为示意数据，仅用于演示产品流程。</span>
    </div>
  );
}
