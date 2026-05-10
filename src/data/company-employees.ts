import { CompanyEmployee } from '@/domain/models/employee'

export const companyEmployees: CompanyEmployee[] = [
  {
    id: '1',
    name: 'Ana López',
    cedula: 'V-12345678',
    position: 'Administración',
    startDate: '2022-03-15',
    active: true,
  },
  {
    id: '2',
    name: 'Ricardo Mesa',
    cedula: 'V-23456789',
    position: 'Sistemas',
    startDate: '2021-06-01',
    active: true,
  },
  {
    id: '3',
    name: 'Laura Martínez',
    cedula: 'V-34567890',
    position: 'Recursos Humanos',
    startDate: '2023-01-10',
    active: true,
  },
  {
    id: '4',
    name: 'Pedro Gómez',
    cedula: 'V-45678901',
    position: 'Contabilidad',
    startDate: '2020-11-20',
    active: false,
  },
]
