/**
 * メインビジュアルとキャッチコピーセクション
 * Why: コンテンツとプレゼンテーションの分離
 */
export function HeroSection() {
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight animate-fade-in-up">
        あなたの市場価値、AIが明確にします。
      </h1>
      <p className="text-lg text-gray-400 max-w-2xl mx-auto animate-fade-in delay-200">
        不確実な未来に具体的な計画を。あなたのスキルと希望単価から、次の一手を導き出します。
      </p>

      {/* 抽象的なグラフビジュアル */}
      <div className="relative w-full h-64 mt-8">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-96 h-48 bg-[#007bff] bg-opacity-20 rounded-full blur-3xl animate-pulse" />
        </div>
        <div className="relative flex items-end justify-center h-full space-x-8 animate-fade-in-up delay-300">
          <div className="w-12 h-20 bg-gray-500 rounded-t-full" />
          <div className="w-12 h-32 bg-[#007bff] rounded-t-full" />
          <div className="w-12 h-48 bg-[#28a745] rounded-t-full" />
        </div>
      </div>
    </div>
  )
}
