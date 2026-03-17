import axios from '@/services/axios'
import type { PaginatedResponse } from '@/models/paging'
import type { ModuleDetail } from '@/models/module'

export async function getModuleById(moduleId: number): Promise<ModuleDetail> {
  try {
    const response = await axios.get(`/modules/${moduleId}`)
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else throw new Error('Failed to fetch module details')
  } catch (error) {
    console.error('Error fetching module details:', error)
    throw error
  }
}

export async function updateModule(
  moduleId: number,
  syllabusId: number,
  title: string,
  orderNumber: number,
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
): Promise<ModuleDetail> {
  try {
    const response = await axios.put(`/modules/${moduleId}`, {
      syllabusId,
      title,
      orderNumber,
      status,
    })
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else {
      throw new Error(response.data.message || 'Failed to update module')
    }
  } catch (error) {
    console.error('Error updating module:', error)
    throw error
  }
}

export async function deleteModule(moduleId: number): Promise<boolean> {
  try {
    const response = await axios.delete(`/modules/${moduleId}`)
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error deleting module:', error)
    throw error
  }
}

export async function reorderModule(
  moduleId: number,
  orderNumber: number
): Promise<boolean> {
  try {
    const response = await axios.put(
      `/modules/${moduleId}/reorder?orderNumber=${orderNumber}`
    )
    if (response.data.code === 1000) {
      return true
    } else {
      return false
    }
  } catch (error) {
    console.error('Error reordering module:', error)
    throw error
  }
}
export async function createModule(
  syllabusId: number,
  title: string,
  orderNumber: number,
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
): Promise<ModuleDetail> {
  try {
    console.log('Creating module with data:', {
      syllabusId,
      title,
      orderNumber,
      status,
    })

    const response = await axios.post('/modules', {
      syllabusId,
      title,
      orderNumber,
      status,
    })

    console.log('Create module response:', response.data)

    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else {
      throw new Error(response.data.message || 'Failed to create module')
    }
  } catch (error: any) {
    console.error('Error creating module:', error)
    console.error('Error response:', error.response?.data)
    throw error
  }
}
export async function getModulesBySyllabusId(
  syllabusId: number
): Promise<ModuleDetail[]> {
  try {
    const response = await axios.get(`/modules/syllabuses/${syllabusId}`)
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result.content
    } else throw new Error('Failed to fetch modules')
  } catch (error) {
    console.error('Error fetching modules by syllabus ID:', error)
    throw error
  }
}

export async function getModulesBySyllabusIdPaginated(
  syllabusId: number,
  page: number = 0,
  size: number = 10,
  sortBy: string = 'orderNumber',
  direction: 'asc' | 'desc' = 'asc'
): Promise<PaginatedResponse<ModuleDetail>> {
  try {
    const queryParams = new URLSearchParams()
    queryParams.append('page', page.toString())
    queryParams.append('size', size.toString())
    queryParams.append('sortBy', sortBy)
    queryParams.append('direction', direction)

    const response = await axios.get(
      `/modules/syllabuses/${syllabusId}?${queryParams.toString()}`
    )
    if (response.data.code === 1000 && response.data.result) {
      return response.data.result
    } else throw new Error('Failed to fetch modules')
  } catch (error) {
    console.error('Error fetching modules by syllabus ID:', error)
    throw error
  }
}
