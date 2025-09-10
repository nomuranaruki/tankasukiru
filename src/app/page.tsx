import { Header } from '@/components/layout/Header'
import { HeroSection } from '@/components/sections/HeroSection'
import { CTAButtons } from '@/components/ui/CTAButtons'

/**
 * メインランディングページ
 * Why: シンプルなページ構成でユーザーの初回体験を最適化
 */
export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#121212] text-white">
      <Header />
      <main className="flex-1 flex flex-col justify-center items-center text-center p-8 mt-16">
        <HeroSection />
        <CTAButtons />
      </main>
    </div>
  )
}
