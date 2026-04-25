'use client'
import Topbar from '@/components/dashboard/Topbar'
import BudgetSimulator from '@/components/simulator/BudgetSimulator'

export default function SimulatorPage() {
  return (
    <>
      <Topbar title="Budget Simulator" />
      <BudgetSimulator />
    </>
  )
}
