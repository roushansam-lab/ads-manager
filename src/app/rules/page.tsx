'use client'
import Topbar from '@/components/dashboard/Topbar'
import RulesEngine from '@/components/rules/RulesEngine'

export default function RulesPage() {
  return (
    <>
      <Topbar title="Auto Rules Engine" />
      <RulesEngine />
    </>
  )
}
