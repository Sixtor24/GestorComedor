import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { mockApi } from '@/infrastructure/repositories/mock-api'
import { CompanyEmployee, DiningWorker } from '@/domain/models/employee'
import { Material, RawMaterial } from '@/domain/models/material'
import { MenuItem } from '@/domain/models/menu'
import { Schedule } from '@/domain/models/schedule'
import { DailyRecord } from '@/domain/models/daily-record'

// Company Employees
export function useCompanyEmployees() {
  return useQuery({
    queryKey: ['companyEmployees'],
    queryFn: mockApi.getCompanyEmployees,
  })
}

export function useAddCompanyEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<CompanyEmployee, 'id'>) => mockApi.addCompanyEmployee(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companyEmployees'] }),
  })
}

export function useUpdateCompanyEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CompanyEmployee> }) =>
      mockApi.updateCompanyEmployee(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companyEmployees'] }),
  })
}

export function useDeleteCompanyEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => mockApi.deleteCompanyEmployee(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companyEmployees'] }),
  })
}

// Dining Workers
export function useDiningWorkers() {
  return useQuery({
    queryKey: ['diningWorkers'],
    queryFn: mockApi.getDiningWorkers,
  })
}

export function useAddDiningWorker() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<DiningWorker, 'id'>) => mockApi.addDiningWorker(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diningWorkers'] }),
  })
}

export function useUpdateDiningWorker() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<DiningWorker> }) =>
      mockApi.updateDiningWorker(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diningWorkers'] }),
  })
}

export function useDeleteDiningWorker() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => mockApi.deleteDiningWorker(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['diningWorkers'] }),
  })
}

// Materials
export function useMaterials() {
  return useQuery({
    queryKey: ['materials'],
    queryFn: mockApi.getMaterials,
  })
}

export function useAddMaterial() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Material, 'id'>) => mockApi.addMaterial(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['materials'] }),
  })
}

// Raw Materials
export function useRawMaterials() {
  return useQuery({
    queryKey: ['rawMaterials'],
    queryFn: mockApi.getRawMaterials,
  })
}

export function useAddRawMaterial() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<RawMaterial, 'id'>) => mockApi.addRawMaterial(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rawMaterials'] }),
  })
}

// Menus
export function useMenus() {
  return useQuery({
    queryKey: ['menus'],
    queryFn: mockApi.getMenus,
  })
}

export function useUpdateMenu() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<MenuItem> }) =>
      mockApi.updateMenu(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menus'] }),
  })
}

// Schedules
export function useSchedules() {
  return useQuery({
    queryKey: ['schedules'],
    queryFn: mockApi.getSchedules,
  })
}

export function useAddSchedule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<Schedule, 'id'>) => mockApi.addSchedule(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['schedules'] }),
  })
}

// Daily Records
export function useDailyRecords() {
  return useQuery({
    queryKey: ['dailyRecords'],
    queryFn: mockApi.getDailyRecords,
  })
}

export function useAddDailyRecord() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: Omit<DailyRecord, 'id'>) => mockApi.addDailyRecord(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dailyRecords'] }),
  })
}
