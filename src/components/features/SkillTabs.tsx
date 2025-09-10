'use client'

import { useState } from 'react'
import { Skill } from '@/types'

interface SkillTabsProps {
  skills: Skill[]
  targetSalary: number
  averageMarketSalary: number
}

/**
 * スキル表示タブコンポーネント
 * Why: カテゴリ別スキル表示の責務を分離
 */
export function SkillTabs({ skills, targetSalary, averageMarketSalary }: SkillTabsProps) {
  const [activeTab, setActiveTab] = useState<'development' | 'infrastructure' | 'project-management'>('development')
  
  const categories = {
    development: '開発系スキル',
    infrastructure: 'インフラ系スキル',
    'project-management': 'プロジェクト管理系スキル'
  }

  const filteredSkills = skills.filter(skill => skill.category === activeTab)

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'high': return 'text-red-400'
      case 'medium': return 'text-yellow-400'
      case 'low': return 'text-green-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="bg-[#1e1e1e] rounded-lg p-6 shadow-xl">
      {/* タブナビゲーション */}
      <div className="flex border-b border-gray-700 mb-4">
        {Object.entries(categories).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key as 'development' | 'infrastructure' | 'project-management')}
            className={`py-2 px-4 transition-colors ${
              activeTab === key
                ? 'border-b-2 border-[#007bff] text-[#007bff]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 市場価値比較 */}
      <div className="mb-6 p-4 bg-[#2a2a2a] rounded-lg">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">希望単価</p>
            <p className="text-xl font-bold text-[#007bff]">¥{targetSalary.toLocaleString()}/月</p>
          </div>
          <div>
            <p className="text-sm text-gray-400">市場平均</p>
            <p className="text-xl font-bold text-gray-300">¥{averageMarketSalary.toLocaleString()}/月</p>
          </div>
        </div>
      </div>

      {/* スキルリスト */}
      <div className="space-y-4">
        {filteredSkills.map((skill) => (
          <div key={skill.id} className="bg-[#2a2a2a] p-4 rounded-lg flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{skill.name}</h3>
              <p className={`text-sm ${getImportanceColor(skill.importance)}`}>
                重要度：{skill.importance === 'high' ? '高' : skill.importance === 'medium' ? '中' : '低'}
              </p>
              <p className="text-gray-400 text-sm mt-1">{skill.description}</p>
            </div>
            <div className="w-32">
              <div className="flex justify-between text-sm text-gray-400 mb-1">
                <span>必要度</span>
                <span>{skill.proficiencyRequired}%</span>
              </div>
              <div className="w-full h-2 bg-gray-600 rounded-full">
                <div 
                  className="h-2 bg-[#007bff] rounded-full transition-all duration-500" 
                  style={{ width: `${skill.proficiencyRequired}%` }} 
                />
              </div>
            </div>
          </div>
        ))}
        
        {filteredSkills.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            このカテゴリのスキルデータがありません
          </div>
        )}
      </div>
    </div>
  )
}
