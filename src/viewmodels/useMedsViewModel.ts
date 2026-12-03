import { useCallback, useEffect, useRef, useState } from 'react'
import { sessionManager } from '@/data/local/sessionManager'
import type {
  AddMedicationRequest,
  CatalogMedicationItem,
  MedicationItem,
  MedicationsData,
} from '@/data/models/meds'
import { medsRepository } from '@/data/repository/medsRepository'
import {
  emitDomainEvent,
  formatLocalIsoDate,
  formatShortDateLabel,
} from '@/viewmodels/viewModelUtils'

export interface MedsListUiState {
  isLoading: boolean
  isRefreshing: boolean
  selectedDate: string
  data: MedicationsData | null
  errorMessage: string | null
}

export interface SearchMedsUiState {
  query: string
  isSearching: boolean
  results: CatalogMedicationItem[]
  errorMessage: string | null
}

export interface SetReminderUiState {
  medicationName: string
  medicationDose: string
  primaryIngredient: string
  therapeuticClass: string
  manufacturer: string
  packaging: string
  dosageForm: string
  priceInr: string
  clinicalInfo: string
  reminderDate: string
  reminderDateLabel: string
  selectedTime: string
  selectedTiming: string
  selectedFrequency: string
  notes: string
  isSaving: boolean
  isSuccess: boolean
  errorMessage: string | null
}

export interface ReminderDetailUiState {
  medication: MedicationItem | null
  isUpdating: boolean
  isDeleted: boolean
  isStatusUpdated: boolean
  errorMessage: string | null
}

export function useMedsViewModel(options?: { autoLoad?: boolean }) {
  const autoLoad = options?.autoLoad ?? true

  const [listState, setListState] = useState<MedsListUiState>(() => ({
    isLoading: false,
    isRefreshing: false,
    selectedDate: formatLocalIsoDate(),
    data: null,
    errorMessage: null,
  }))

  const [searchState, setSearchState] = useState<SearchMedsUiState>({
    query: '',
    isSearching: false,
    results: [],
    errorMessage: null,
  })

  const [setReminderState, setSetReminderState] = useState<SetReminderUiState>(() => ({
    medicationName: '',
    medicationDose: '',
    primaryIngredient: '',
    therapeuticClass: '',
    manufacturer: '',
    packaging: '',
    dosageForm: '',
    priceInr: '',
    clinicalInfo: '',
    reminderDate: formatLocalIsoDate(),
    reminderDateLabel: formatShortDateLabel(),
    selectedTime: '8:00 AM',
    selectedTiming: 'After Meal',
    selectedFrequency: 'Daily',
    notes: '',
    isSaving: false,
    isSuccess: false,
    errorMessage: null,
  }))

  const [detailState, setDetailState] = useState<ReminderDetailUiState>({
    medication: null,
    isUpdating: false,
    isDeleted: false,
    isStatusUpdated: false,
    errorMessage: null,
  })

  const listAbortRef = useRef<AbortController | null>(null)
  const searchAbortRef = useRef<AbortController | null>(null)
  const searchDebounceRef = useRef<number | null>(null)
  const selectedDateRef = useRef(listState.selectedDate)

  useEffect(() => {
    selectedDateRef.current = listState.selectedDate
  }, [listState.selectedDate])

  const loadMedications = useCallback(
    async (date?: string, isRefresh = false): Promise<MedicationsData | null> => {
      if (!sessionManager.isLoggedIn()) return null
      const targetDate = date ?? selectedDateRef.current

      listAbortRef.current?.abort()
      const controller = new AbortController()
      listAbortRef.current = controller

      setListState((prev) => ({
        ...prev,
        isLoading: isRefresh ? prev.isLoading : prev.data === null,
        isRefreshing: isRefresh,
        selectedDate: targetDate,
        errorMessage: null,
      }))

      const result = await medsRepository.getMedications(targetDate, controller.signal)
      if (controller.signal.aborted) return null

      if (!result.ok) {
        setListState((prev) => ({
          ...prev,
          isLoading: false,
          isRefreshing: false,
          errorMessage: result.error,
        }))
        return null
      }

      setListState({
        isLoading: false,
        isRefreshing: false,
        selectedDate: targetDate,
        data: result.data,
        errorMessage: null,
      })
      return result.data
    },
    [],
  )

  useEffect(() => {
    if (!autoLoad || !sessionManager.isLoggedIn()) return
    const timer = window.setTimeout(() => {
      void loadMedications()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      if (searchDebounceRef.current) {
        window.clearTimeout(searchDebounceRef.current)
      }
      listAbortRef.current?.abort()
      searchAbortRef.current?.abort()
    }
  }, [autoLoad, loadMedications])

  const searchMedications = useCallback((query: string, immediate = false) => {
    setSearchState((prev) => ({ ...prev, query, isSearching: true, errorMessage: null }))

    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current)
    }

    const executeSearch = async () => {
      searchAbortRef.current?.abort()
      const controller = new AbortController()
      searchAbortRef.current = controller

      const result = await medsRepository.searchMedications(query, controller.signal)
      if (controller.signal.aborted) return

      if (!result.ok) {
        setSearchState((prev) => ({
          ...prev,
          isSearching: false,
          errorMessage: result.error,
        }))
        return
      }

      setSearchState((prev) => ({
        ...prev,
        isSearching: false,
        results: result.data.medications,
        errorMessage: null,
      }))
    }

    if (immediate) {
      void executeSearch()
    } else {
      searchDebounceRef.current = window.setTimeout(() => {
        void executeSearch()
      }, 280)
    }
  }, [])

  const selectCatalogMedication = useCallback((item: CatalogMedicationItem) => {
    setSetReminderState((prev) => ({
      ...prev,
      medicationName: item.name,
      medicationDose: item.dose || item.primary_strength || '',
      primaryIngredient: item.primary_ingredient || '',
      therapeuticClass: item.category || '',
      manufacturer: item.manufacturer || '',
      packaging: item.packaging || '',
      dosageForm: item.dosage_form || '',
      priceInr: item.price_inr || '',
      clinicalInfo: item.info || '',
      selectedTiming: item.timing || prev.selectedTiming,
      isSuccess: false,
      errorMessage: null,
    }))
  }, [])

  const updateReminderField = useCallback(
    <K extends keyof SetReminderUiState>(field: K, value: SetReminderUiState[K]) => {
      setSetReminderState((prev) => ({
        ...prev,
        [field]: value,
        isSuccess: false,
        errorMessage: null,
      }))
    },
    [],
  )

  const addMedication = useCallback(
    async (override?: Partial<AddMedicationRequest>): Promise<boolean> => {
      const name = (override?.name ?? setReminderState.medicationName).trim()
      const dose = (override?.dose ?? setReminderState.medicationDose).trim()
      const reminderTime = (override?.reminder_time ?? setReminderState.selectedTime).trim()
      const reminderDate = (override?.reminder_date ?? setReminderState.reminderDate).trim()

      if (!name) {
        setSetReminderState((prev) => ({ ...prev, errorMessage: 'Medication name is required.' }))
        return false
      }
      if (!dose) {
        setSetReminderState((prev) => ({ ...prev, errorMessage: 'Dosage is required.' }))
        return false
      }

      setSetReminderState((prev) => ({
        ...prev,
        isSaving: true,
        isSuccess: false,
        errorMessage: null,
      }))

      const result = await medsRepository.addMedication({
        name,
        dose,
        reminder_time: reminderTime || '8:00 AM',
        reminder_date: reminderDate || formatLocalIsoDate(),
        timing: override?.timing ?? setReminderState.selectedTiming,
        frequency: override?.frequency ?? setReminderState.selectedFrequency,
        notes: override?.notes ?? setReminderState.notes,
        therapeutic_class: override?.therapeutic_class ?? (setReminderState.therapeuticClass || null),
        category: override?.category ?? (setReminderState.therapeuticClass || null),
        manufacturer: override?.manufacturer ?? (setReminderState.manufacturer || null),
        primary_ingredient:
          override?.primary_ingredient ?? (setReminderState.primaryIngredient || null),
        packaging: override?.packaging ?? (setReminderState.packaging || null),
        dosage_form: override?.dosage_form ?? (setReminderState.dosageForm || null),
      })

      if (!result.ok) {
        setSetReminderState((prev) => ({
          ...prev,
          isSaving: false,
          isSuccess: false,
          errorMessage: result.error,
        }))
        return false
      }

      setSetReminderState((prev) => ({
        ...prev,
        isSaving: false,
        isSuccess: true,
        errorMessage: null,
      }))
      emitDomainEvent('meds:changed')
      void loadMedications(selectedDateRef.current, true)
      return true
    },
    [setReminderState, loadMedications],
  )

  const selectMedicationDetail = useCallback((medication: MedicationItem | null) => {
    setDetailState({
      medication,
      isUpdating: false,
      isDeleted: false,
      isStatusUpdated: false,
      errorMessage: null,
    })
  }, [])

  const updateMedicationStatus = useCallback(
    async (
      medicationId: number,
      status: string,
      options?: {
        medicationName?: string | null
        snoozeMinutes?: number | null
        newReminderTime?: string | null
      },
    ): Promise<boolean> => {
      setDetailState((prev) => ({
        ...prev,
        isUpdating: true,
        isStatusUpdated: false,
        errorMessage: null,
      }))

      const result = await medsRepository.updateMedicationStatus({
        medication_id: medicationId,
        status,
        medication_name: options?.medicationName ?? null,
        snooze_minutes: options?.snoozeMinutes ?? null,
        new_reminder_time: options?.newReminderTime ?? null,
      })

      if (!result.ok) {
        setDetailState((prev) => ({
          ...prev,
          isUpdating: false,
          errorMessage: result.error,
        }))
        return false
      }

      setDetailState((prev) => ({
        ...prev,
        isUpdating: false,
        isStatusUpdated: true,
        medication:
          prev.medication && prev.medication.id === medicationId
            ? {
                ...prev.medication,
                status: result.data.status,
                reminder_time: result.data.reminder_time || prev.medication.reminder_time,
              }
            : prev.medication,
      }))

      emitDomainEvent('meds:changed')
      void loadMedications(selectedDateRef.current, true)
      return true
    },
    [loadMedications],
  )

  const deleteMedication = useCallback(
    async (medicationId: number): Promise<boolean> => {
      setDetailState((prev) => ({
        ...prev,
        isUpdating: true,
        isDeleted: false,
        errorMessage: null,
      }))

      const result = await medsRepository.deleteMedication(medicationId)
      if (!result.ok) {
        setDetailState((prev) => ({
          ...prev,
          isUpdating: false,
          errorMessage: result.error,
        }))
        return false
      }

      setDetailState((prev) => ({
        ...prev,
        isUpdating: false,
        isDeleted: true,
        medication: null,
      }))
      emitDomainEvent('meds:changed')
      void loadMedications(selectedDateRef.current, true)
      return true
    },
    [loadMedications],
  )

  return {
    listState,
    searchState,
    setReminderState,
    detailState,
    loadMedications,
    searchMedications,
    selectCatalogMedication,
    updateReminderField,
    addMedication,
    selectMedicationDetail,
    updateMedicationStatus,
    deleteMedication,
  }
}
