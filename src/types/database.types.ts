// =============================================================================
// AutoCRM — Supabase Database Types
// This file mirrors the PostgreSQL schema defined in supabase/database.sql.
// In production, regenerate with: supabase gen types typescript --local
// =============================================================================

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          name: string
          slug: string
          cnpj: string | null
          phone: string | null
          email: string | null
          address: string | null
          city: string | null
          state: string | null
          logo_url: string | null
          timezone: string
          plan: 'trial' | 'basic' | 'pro' | 'enterprise'
          plan_expires_at: string | null
          max_users: number
          is_active: boolean
          settings: Json
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          cnpj?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          logo_url?: string | null
          timezone?: string
          plan?: 'trial' | 'basic' | 'pro' | 'enterprise'
          plan_expires_at?: string | null
          max_users?: number
          is_active?: boolean
          settings?: Json
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          cnpj?: string | null
          phone?: string | null
          email?: string | null
          address?: string | null
          city?: string | null
          state?: string | null
          logo_url?: string | null
          timezone?: string
          plan?: 'trial' | 'basic' | 'pro' | 'enterprise'
          plan_expires_at?: string | null
          max_users?: number
          is_active?: boolean
          settings?: Json
          updated_at?: string
          deleted_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
          company_id: string | null
          full_name: string
          email: string
          phone: string | null
          role: 'super_admin' | 'admin' | 'sdr' | 'seller'
          avatar_url: string | null
          is_active: boolean
          last_login_at: string | null
          notification_settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id?: string | null
          full_name: string
          email: string
          phone?: string | null
          role: 'super_admin' | 'admin' | 'sdr' | 'seller'
          avatar_url?: string | null
          is_active?: boolean
          last_login_at?: string | null
          notification_settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string | null
          full_name?: string
          email?: string
          phone?: string | null
          role?: 'super_admin' | 'admin' | 'sdr' | 'seller'
          avatar_url?: string | null
          is_active?: boolean
          last_login_at?: string | null
          notification_settings?: Json
          updated_at?: string
        }
        Relationships: []
      }
      pipeline_stages: {
        Row: {
          id: string
          company_id: string
          name: string
          description: string | null
          position: number
          color: string | null
          is_default_entry: boolean
          is_won: boolean
          is_lost: boolean
          requires_negotiation: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          description?: string | null
          position: number
          color?: string | null
          is_default_entry?: boolean
          is_won?: boolean
          is_lost?: boolean
          requires_negotiation?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          description?: string | null
          position?: number
          color?: string | null
          is_default_entry?: boolean
          is_won?: boolean
          is_lost?: boolean
          requires_negotiation?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          company_id: string
          current_stage_id: string | null
          assigned_to: string | null
          created_by: string
          name: string
          phone: string
          phone_secondary: string | null
          email: string | null
          cpf: string | null
          status: 'novo' | 'qualificado' | 'em_negociacao' | 'convertido' | 'perdido'
          interest_vehicle: string | null
          interest_year_from: number | null
          interest_year_to: number | null
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          has_trade_in: boolean | null
          trade_in_vehicle: string | null
          trade_in_estimated_value: number | null
          budget: number | null
          urgency: 'baixa' | 'media' | 'alta' | null
          origin: 'visita_fisica' | 'telefone' | 'indicacao' | 'portal' | 'site' | 'outro' | null
          origin_detail: string | null
          quality_score: number | null
          notes: string | null
          last_activity_at: string | null
          last_activity_type: string | null
          lost_reason: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes: string | null
          lost_at: string | null
          converted_at: string | null
          created_at: string
          updated_at: string
          deleted_at: string | null
        }
        Insert: {
          id?: string
          company_id: string
          current_stage_id?: string | null
          assigned_to?: string | null
          created_by: string
          name: string
          phone: string
          phone_secondary?: string | null
          email?: string | null
          cpf?: string | null
          status?: 'novo' | 'qualificado' | 'em_negociacao' | 'convertido' | 'perdido'
          interest_vehicle?: string | null
          interest_year_from?: number | null
          interest_year_to?: number | null
          payment_method?: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          has_trade_in?: boolean | null
          trade_in_vehicle?: string | null
          trade_in_estimated_value?: number | null
          budget?: number | null
          urgency?: 'baixa' | 'media' | 'alta' | null
          origin?: 'visita_fisica' | 'telefone' | 'indicacao' | 'portal' | 'site' | 'outro' | null
          origin_detail?: string | null
          quality_score?: number | null
          notes?: string | null
          last_activity_at?: string | null
          last_activity_type?: string | null
          lost_reason?: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes?: string | null
          lost_at?: string | null
          converted_at?: string | null
          created_at?: string
          updated_at?: string
          deleted_at?: string | null
        }
        Update: {
          id?: string
          company_id?: string
          current_stage_id?: string | null
          assigned_to?: string | null
          created_by?: string
          name?: string
          phone?: string
          phone_secondary?: string | null
          email?: string | null
          cpf?: string | null
          status?: 'novo' | 'qualificado' | 'em_negociacao' | 'convertido' | 'perdido'
          interest_vehicle?: string | null
          interest_year_from?: number | null
          interest_year_to?: number | null
          payment_method?: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          has_trade_in?: boolean | null
          trade_in_vehicle?: string | null
          trade_in_estimated_value?: number | null
          budget?: number | null
          urgency?: 'baixa' | 'media' | 'alta' | null
          origin?: 'visita_fisica' | 'telefone' | 'indicacao' | 'portal' | 'site' | 'outro' | null
          origin_detail?: string | null
          quality_score?: number | null
          notes?: string | null
          last_activity_at?: string | null
          last_activity_type?: string | null
          lost_reason?: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes?: string | null
          lost_at?: string | null
          converted_at?: string | null
          updated_at?: string
          deleted_at?: string | null
        }
        Relationships: []
      }
      lead_activities: {
        Row: {
          id: string
          company_id: string
          lead_id: string
          user_id: string | null
          type: string
          title: string
          content: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          lead_id: string
          user_id?: string | null
          type: string
          title: string
          content?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          lead_id?: string
          user_id?: string | null
          type?: string
          title?: string
          content?: string | null
          metadata?: Json | null
        }
        Relationships: []
      }
      tasks: {
        Row: {
          id: string
          company_id: string
          lead_id: string | null
          assigned_to: string
          created_by: string
          title: string
          description: string | null
          type: 'manual' | 'auto_first_contact' | 'auto_followup' | 'auto_visit_confirm' | 'auto_reschedule'
          status: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada' | 'atrasada'
          priority: 'alta' | 'media' | 'baixa'
          due_date: string | null
          due_time: string | null
          completed_at: string | null
          completed_by: string | null
          completion_notes: string | null
          cancelled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          lead_id?: string | null
          assigned_to: string
          created_by: string
          title: string
          description?: string | null
          type?: 'manual' | 'auto_first_contact' | 'auto_followup' | 'auto_visit_confirm' | 'auto_reschedule'
          status?: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada' | 'atrasada'
          priority?: 'alta' | 'media' | 'baixa'
          due_date?: string | null
          due_time?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_notes?: string | null
          cancelled_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          lead_id?: string | null
          assigned_to?: string
          title?: string
          description?: string | null
          type?: 'manual' | 'auto_first_contact' | 'auto_followup' | 'auto_visit_confirm' | 'auto_reschedule'
          status?: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada' | 'atrasada'
          priority?: 'alta' | 'media' | 'baixa'
          due_date?: string | null
          due_time?: string | null
          completed_at?: string | null
          completed_by?: string | null
          completion_notes?: string | null
          cancelled_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      visits: {
        Row: {
          id: string
          company_id: string
          lead_id: string
          seller_id: string
          scheduled_by: string
          scheduled_at: string
          duration_minutes: number
          location: string | null
          vehicles_to_show: string[] | null
          notes: string | null
          status: 'agendada' | 'confirmada' | 'realizada' | 'nao_compareceu' | 'cancelada' | 'reagendada'
          confirmation_notes: string | null
          result_notes: string | null
          result_recorded_at: string | null
          result_recorded_by: string | null
          no_show_reason: string | null
          rescheduled_to: string | null
          cancelled_at: string | null
          cancelled_reason: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          lead_id: string
          seller_id: string
          scheduled_by: string
          scheduled_at: string
          duration_minutes?: number
          location?: string | null
          vehicles_to_show?: string[] | null
          notes?: string | null
          status?: 'agendada' | 'confirmada' | 'realizada' | 'nao_compareceu' | 'cancelada' | 'reagendada'
          confirmation_notes?: string | null
          result_notes?: string | null
          result_recorded_at?: string | null
          result_recorded_by?: string | null
          no_show_reason?: string | null
          rescheduled_to?: string | null
          cancelled_at?: string | null
          cancelled_reason?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          lead_id?: string
          seller_id?: string
          scheduled_at?: string
          duration_minutes?: number
          location?: string | null
          vehicles_to_show?: string[] | null
          notes?: string | null
          status?: 'agendada' | 'confirmada' | 'realizada' | 'nao_compareceu' | 'cancelada' | 'reagendada'
          confirmation_notes?: string | null
          result_notes?: string | null
          result_recorded_at?: string | null
          result_recorded_by?: string | null
          no_show_reason?: string | null
          rescheduled_to?: string | null
          cancelled_at?: string | null
          cancelled_reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      negotiations: {
        Row: {
          id: string
          company_id: string
          lead_id: string
          seller_id: string
          visit_id: string | null
          created_by: string
          vehicle: string
          vehicle_year: number | null
          vehicle_color: string | null
          vehicle_plate: string | null
          list_price: number | null
          proposed_price: number
          final_price: number | null
          discount_amount: number | null
          discount_percent: number | null
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
          installments: number | null
          down_payment: number | null
          trade_in_vehicle: string | null
          trade_in_value: number | null
          extras_included: string | null
          status: 'aberta' | 'aguardando_aprovacao' | 'aprovada' | 'recusada' | 'fechada' | 'perdida'
          approval_requested_at: string | null
          approved_by: string | null
          approved_at: string | null
          approval_notes: string | null
          lost_reason: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes: string | null
          lost_at: string | null
          closed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          lead_id: string
          seller_id: string
          visit_id?: string | null
          created_by: string
          vehicle: string
          vehicle_year?: number | null
          vehicle_color?: string | null
          vehicle_plate?: string | null
          list_price?: number | null
          proposed_price: number
          final_price?: number | null
          discount_amount?: number | null
          discount_percent?: number | null
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
          installments?: number | null
          down_payment?: number | null
          trade_in_vehicle?: string | null
          trade_in_value?: number | null
          extras_included?: string | null
          status?: 'aberta' | 'aguardando_aprovacao' | 'aprovada' | 'recusada' | 'fechada' | 'perdida'
          approval_requested_at?: string | null
          approved_by?: string | null
          approved_at?: string | null
          approval_notes?: string | null
          lost_reason?: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes?: string | null
          lost_at?: string | null
          closed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          lead_id?: string
          seller_id?: string
          visit_id?: string | null
          vehicle?: string
          vehicle_year?: number | null
          vehicle_color?: string | null
          vehicle_plate?: string | null
          list_price?: number | null
          proposed_price?: number
          final_price?: number | null
          discount_amount?: number | null
          discount_percent?: number | null
          payment_method?: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
          installments?: number | null
          down_payment?: number | null
          trade_in_vehicle?: string | null
          trade_in_value?: number | null
          extras_included?: string | null
          status?: 'aberta' | 'aguardando_aprovacao' | 'aprovada' | 'recusada' | 'fechada' | 'perdida'
          approval_requested_at?: string | null
          approved_by?: string | null
          approved_at?: string | null
          approval_notes?: string | null
          lost_reason?: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro' | null
          lost_reason_notes?: string | null
          lost_at?: string | null
          closed_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      negotiation_proposals: {
        Row: {
          id: string
          company_id: string
          negotiation_id: string
          proposed_by: string | null
          direction: 'seller_to_client' | 'client_to_seller'
          price: number
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          down_payment: number | null
          installments: number | null
          extras: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          negotiation_id: string
          proposed_by?: string | null
          direction: 'seller_to_client' | 'client_to_seller'
          price: number
          payment_method?: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          down_payment?: number | null
          installments?: number | null
          extras?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          negotiation_id?: string
          proposed_by?: string | null
          direction?: 'seller_to_client' | 'client_to_seller'
          price?: number
          payment_method?: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing' | null
          down_payment?: number | null
          installments?: number | null
          extras?: string | null
          notes?: string | null
        }
        Relationships: []
      }
      sales: {
        Row: {
          id: string
          company_id: string
          negotiation_id: string
          lead_id: string
          seller_id: string
          vehicle: string
          vehicle_year: number | null
          vehicle_color: string | null
          vehicle_plate: string | null
          vehicle_chassis: string | null
          final_price: number
          down_payment: number | null
          trade_in_value: number | null
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
          installments: number | null
          extras_included: string | null
          status: 'pendente_entrega' | 'entregue' | 'cancelada'
          closed_at: string
          expected_delivery_at: string | null
          delivered_at: string | null
          delivery_confirmed_by: string | null
          delivery_notes: string | null
          cancelled_at: string | null
          cancelled_reason: string | null
          cancelled_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          negotiation_id: string
          lead_id: string
          seller_id: string
          vehicle: string
          vehicle_year?: number | null
          vehicle_color?: string | null
          vehicle_plate?: string | null
          vehicle_chassis?: string | null
          final_price: number
          down_payment?: number | null
          trade_in_value?: number | null
          payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
          installments?: number | null
          extras_included?: string | null
          status?: 'pendente_entrega' | 'entregue' | 'cancelada'
          closed_at: string
          expected_delivery_at?: string | null
          delivered_at?: string | null
          delivery_confirmed_by?: string | null
          delivery_notes?: string | null
          cancelled_at?: string | null
          cancelled_reason?: string | null
          cancelled_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          status?: 'pendente_entrega' | 'entregue' | 'cancelada'
          expected_delivery_at?: string | null
          delivered_at?: string | null
          delivery_confirmed_by?: string | null
          delivery_notes?: string | null
          cancelled_at?: string | null
          cancelled_reason?: string | null
          cancelled_by?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      user_companies: {
        Row: {
          id: string
          user_id: string
          company_id: string
          role: 'super_admin' | 'admin' | 'sdr' | 'seller'
          is_primary: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_id: string
          role: 'super_admin' | 'admin' | 'sdr' | 'seller'
          is_primary?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_id?: string
          role?: 'super_admin' | 'admin' | 'sdr' | 'seller'
          is_primary?: boolean
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          company_id: string
          user_id: string
          type: string
          title: string
          body: string | null
          entity_type: string | null
          entity_id: string | null
          action_url: string | null
          is_read: boolean
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          company_id: string
          user_id: string
          type: string
          title: string
          body?: string | null
          entity_type?: string | null
          entity_id?: string | null
          action_url?: string | null
          is_read?: boolean
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          is_read?: boolean
          read_at?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: number
          company_id: string | null
          table_name: string
          record_id: string | null
          action: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE' | 'LOGIN' | 'LOGOUT' | 'ACCESS_DENIED' | 'EXPORT' | 'IMPORT'
          old_data: Json | null
          new_data: Json | null
          changed_fields: string[] | null
          changed_by: string | null
          changed_by_email: string | null
          changed_by_role: string | null
          ip_address: string | null
          user_agent: string | null
          session_id: string | null
          severity: 'INFO' | 'WARNING' | 'ERROR'
          notes: string | null
          created_at: string
        }
        Insert: Record<string, never>
        Update: Record<string, never>
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'super_admin' | 'admin' | 'sdr' | 'seller'
      lead_status: 'novo' | 'qualificado' | 'em_negociacao' | 'convertido' | 'perdido'
      task_status: 'pendente' | 'em_andamento' | 'concluida' | 'cancelada' | 'atrasada'
      task_priority: 'alta' | 'media' | 'baixa'
      visit_status: 'agendada' | 'confirmada' | 'realizada' | 'nao_compareceu' | 'cancelada' | 'reagendada'
      negotiation_status: 'aberta' | 'aguardando_aprovacao' | 'aprovada' | 'recusada' | 'fechada' | 'perdida'
      sale_status: 'pendente_entrega' | 'entregue' | 'cancelada'
      payment_method: 'a_vista' | 'financiamento' | 'consorcio' | 'leasing'
      loss_reason: 'preco' | 'produto' | 'concorrente' | 'prazo' | 'credito_negado' | 'desistencia' | 'sem_contato' | 'outro'
      audit_action: 'INSERT' | 'UPDATE' | 'DELETE' | 'SOFT_DELETE' | 'LOGIN' | 'LOGOUT' | 'ACCESS_DENIED' | 'EXPORT' | 'IMPORT'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type Enums<T extends keyof Database['public']['Enums']> =
  Database['public']['Enums'][T]
