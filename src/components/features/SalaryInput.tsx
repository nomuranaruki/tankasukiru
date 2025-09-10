'use client'

import { useState } from 'react'

interface SalaryInputProps {
  onSalarySubmit: (salary: number) => void
  isLoading?: boolean
}

/**
 * 単価入力フォームコンポーネント
 * Why: 単価入力の責務を分離し、再利用性を向上
 */
export function SalaryInput({ onSalarySubmit, isLoading = false }: SalaryInputProps) {
  const [salary, setSalary] = useState<string>('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const salaryNum = parseInt(salary, 10)
    if (!isNaN(salaryNum) && salaryNum > 0) {
      onSalarySubmit(salaryNum)
    }
  }

  return (
    <div className="flex items-center space-x-4 mb-8">
      <span className="text-xl">希望月額単価:</span>
      <input
        type="number"
        placeholder="例: 80"
        value={salary}
        onChange={(e) => setSalary(e.target.value)}
        className="bg-[#1e1e1e] border border-gray-700 rounded-lg py-2 px-4 text-white placeholder-gray-500 w-32 focus:outline-none focus:ring-2 focus:ring-[#007bff]"
        disabled={isLoading}
      />
      <span className="text-xl">万円</span>
      <button 
        onClick={handleSubmit}
        className="bg-[#007bff] hover:bg-blue-600 transition-colors text-white font-semibold py-2 px-6 rounded-lg"
        disabled={isLoading || !salary}
      >
        {isLoading ? '調べています...' : '調べる'}
      </button>
    </div>
  )
}
