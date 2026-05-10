import { users } from '@/data/users'
import { companyEmployees } from '@/data/company-employees'
import { diningWorkers } from '@/data/dining-workers'
import { materials } from '@/data/materials'
import { rawMaterials } from '@/data/raw-materials'
import { menus } from '@/data/menus'
import { schedules } from '@/data/schedules'
import { dailyRecords } from '@/data/daily-records'
import { User } from '@/domain/models/user'
import { CompanyEmployee, DiningWorker } from '@/domain/models/employee'
import { Material, RawMaterial } from '@/domain/models/material'
import { MenuItem } from '@/domain/models/menu'
import { Schedule } from '@/domain/models/schedule'
import { DailyRecord } from '@/domain/models/daily-record'

const delay = (ms: number = 500) => new Promise((resolve) => setTimeout(resolve, ms))

// In-memory state for mutations
let employeesState = [...companyEmployees]
let workersState = [...diningWorkers]
let materialsState = [...materials]
let rawMaterialsState = [...rawMaterials]
let menusState = [...menus]
let schedulesState = [...schedules]
let recordsState = [...dailyRecords]

export const mockApi = {
  // Auth
  async login(username: string, password: string): Promise<User | null> {
    await delay(800)
    const user = users.find(
      (u) => u.username === username && u.password === password
    )
    return user || null
  },

  // Company Employees
  async getCompanyEmployees(): Promise<CompanyEmployee[]> {
    await delay(400)
    return [...employeesState]
  },
  async addCompanyEmployee(employee: Omit<CompanyEmployee, 'id'>): Promise<CompanyEmployee> {
    await delay(400)
    const newEmployee = { ...employee, id: String(Date.now()) }
    employeesState.push(newEmployee)
    return newEmployee
  },
  async updateCompanyEmployee(id: string, data: Partial<CompanyEmployee>): Promise<CompanyEmployee> {
    await delay(400)
    employeesState = employeesState.map((e) =>
      e.id === id ? { ...e, ...data } : e
    )
    return employeesState.find((e) => e.id === id)!
  },
  async deleteCompanyEmployee(id: string): Promise<void> {
    await delay(400)
    employeesState = employeesState.filter((e) => e.id !== id)
  },

  // Dining Workers
  async getDiningWorkers(): Promise<DiningWorker[]> {
    await delay(400)
    return [...workersState]
  },
  async addDiningWorker(worker: Omit<DiningWorker, 'id'>): Promise<DiningWorker> {
    await delay(400)
    const newWorker = { ...worker, id: String(Date.now()) }
    workersState.push(newWorker)
    return newWorker
  },
  async updateDiningWorker(id: string, data: Partial<DiningWorker>): Promise<DiningWorker> {
    await delay(400)
    workersState = workersState.map((w) =>
      w.id === id ? { ...w, ...data } : w
    )
    return workersState.find((w) => w.id === id)!
  },
  async deleteDiningWorker(id: string): Promise<void> {
    await delay(400)
    workersState = workersState.filter((w) => w.id !== id)
  },

  // Materials
  async getMaterials(): Promise<Material[]> {
    await delay(400)
    return [...materialsState]
  },
  async addMaterial(material: Omit<Material, 'id'>): Promise<Material> {
    await delay(400)
    const newMaterial = { ...material, id: String(Date.now()) }
    materialsState.push(newMaterial)
    return newMaterial
  },
  async updateMaterial(id: string, data: Partial<Material>): Promise<Material> {
    await delay(400)
    materialsState = materialsState.map((m) =>
      m.id === id ? { ...m, ...data } : m
    )
    return materialsState.find((m) => m.id === id)!
  },

  // Raw Materials
  async getRawMaterials(): Promise<RawMaterial[]> {
    await delay(400)
    return [...rawMaterialsState]
  },
  async addRawMaterial(material: Omit<RawMaterial, 'id'>): Promise<RawMaterial> {
    await delay(400)
    const newMaterial = { ...material, id: String(Date.now()) }
    rawMaterialsState.push(newMaterial)
    return newMaterial
  },
  async updateRawMaterial(id: string, data: Partial<RawMaterial>): Promise<RawMaterial> {
    await delay(400)
    rawMaterialsState = rawMaterialsState.map((m) =>
      m.id === id ? { ...m, ...data } : m
    )
    return rawMaterialsState.find((m) => m.id === id)!
  },

  // Menus
  async getMenus(): Promise<MenuItem[]> {
    await delay(400)
    return [...menusState]
  },
  async updateMenu(id: string, data: Partial<MenuItem>): Promise<MenuItem> {
    await delay(400)
    menusState = menusState.map((m) =>
      m.id === id ? { ...m, ...data } : m
    )
    return menusState.find((m) => m.id === id)!
  },

  // Schedules
  async getSchedules(): Promise<Schedule[]> {
    await delay(400)
    return [...schedulesState]
  },
  async addSchedule(schedule: Omit<Schedule, 'id'>): Promise<Schedule> {
    await delay(400)
    const newSchedule = { ...schedule, id: String(Date.now()) }
    schedulesState.push(newSchedule)
    return newSchedule
  },

  // Daily Records
  async getDailyRecords(): Promise<DailyRecord[]> {
    await delay(400)
    return [...recordsState]
  },
  async addDailyRecord(record: Omit<DailyRecord, 'id'>): Promise<DailyRecord> {
    await delay(400)
    const newRecord = { ...record, id: String(Date.now()) }
    recordsState.push(newRecord)
    return newRecord
  },
}
