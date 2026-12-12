// dsh-agenda — browser half. Registers the left-sidebar panel row and its main page.
window.__ModuleLoader__.load({
  id: 'dsh-agenda',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const PANEL_ID = 'dsh-agenda'
    const NS = 'dsh-agenda'
    const API = '/dsh-agenda'
    const LS_STATE = 'dsh-agenda:state:v1'
    const LS_VIEW = 'dsh-agenda:view:v1'

    const DICT = {
      zh: {
        panel: '议程',
        title: '议程与工作单',
        subtitle: '日历 · 议程 · 工作单，一处管完',
        new: '新建',
        newAgenda: '新建议程',
        newOrder: '新建工作单',
        save: '保存',
        saving: '保存中…',
        cancel: '取消',
        delete: '删除',
        edit: '编辑',
        close: '关闭',
        today: '今天',
        prevMonth: '上个月',
        nextMonth: '下个月',
        tabCalendar: '日历',
        tabList: '议程',
        tabOrders: '工作单',
        tabSync: '订阅',
        statToday: '今日',
        statTodo: '待办',
        statDoing: '进行中',
        statOverdue: '逾期',
        search: '搜索标题、备注、工单号…',
        filterAll: '全部',
        statusTodo: '待办',
        statusDoing: '进行中',
        statusDone: '已完成',
        priorityLow: '低',
        priorityNormal: '普通',
        priorityHigh: '高',
        priorityUrgent: '紧急',
        kindAgenda: '议程',
        kindWorkorder: '工作单',
        fieldKind: '类型',
        fieldTitle: '标题',
        fieldDate: '日期',
        fieldTime: '时间',
        fieldEndTime: '结束',
        fieldAllDay: '全天',
        fieldStatus: '状态',
        fieldPriority: '优先级',
        fieldCategory: '分类',
        fieldNotes: '备注',
        fieldRemind: '提醒',
        fieldCode: '工单号',
        fieldAssignee: '负责人',
        fieldProject: '项目',
        fieldCustomer: '客户',
        fieldProgress: '进度',
        remindNone: '不提醒',
        remind10: '提前 10 分钟',
        remind30: '提前 30 分钟',
        remind60: '提前 1 小时',
        remind1440: '提前 1 天',
        emptyDay: '这天没有安排',
        emptyList: '还没有议程。点「新建」记下第一件事。',
        emptyOrders: '还没有工作单。新建一张，开始跟踪进度。',
        emptyFilter: '没有匹配的记录',
        selectedDay: '当日安排',
        addOnDay: '添加',
        unscheduled: '未排期',
        dayToday: '今天',
        dayTomorrow: '明天',
        dayYesterday: '昨天',
        syncTitle: '日历订阅',
        syncIntro: '把议程发布成 iCalendar 订阅地址，Google 日历、Outlook、Apple 日历都能读取；也可以导出 .ics 文件带走。',
        copy: '复制',
        copied: '已复制',
        open: '打开',
        importIcs: '导入 .ics 文件',
        importUrl: '从链接导入 .ics',
        importPlaceholder: 'https://example.com/calendar.ics',
        importBtn: '导入',
        exportIcs: '导出 .ics',
        googleHint: 'Google 日历：其他日历 → 通过网址添加',
        outlookHint: 'Outlook：添加日历 → 从 Internet 订阅',
        appleHint: 'Apple 日历：文件 → 新建日历订阅',
        localMode: '本地模式：宿主接口不可用，数据保存在当前浏览器',
        serverMode: '已连接宿主，改动即时写入共享数据文件',
        loading: '正在连接宿主…',
        dataFile: '数据文件',
        danger: '清空全部数据',
        clearConfirm: '确定清空全部议程、工作单与每日清单？此操作不可撤销。',
        deleteConfirm: '删除这条记录？',
        confirm: '确定',
        toastSaved: '已保存',
        toastDeleted: '已删除',
        toastImported: '已导入 {n} 条',
        toastImportEmpty: '没有找到可导入的事件',
        toastError: '操作失败',
        toastLocal: '宿主接口不可用，已切换本地模式',
        toastCleared: '已清空',
        total: '共 {n} 条',
        openOrders: '{n} 张未完成',
        progressLabel: '进度 {n}%',
        due: '截止',
        titleRequired: '请填写标题',
        dateRequired: '请选择日期',
        lunar: '农历',
        countdown: '倒计时',
        countdownMonth: '{month} · 剩 {d} 天',
        countdownOpen: '未完成 {n} 项',
        countdownPick: '选择未完成事件',
        countdownNearest: '最近未完成',
        countdownDays: '距离「{title}」还有 {d} 天 {h} 小时',
        countdownHours: '距离「{title}」还有 {h} 小时 {m} 分',        countdownToday: '「{title}」今天 {time}',
        countdownOverdue: '「{title}」已逾期 {d} 天',
        countdownNone: '没有未完成事项',
        countdownEnded: '本月已结束',
        daily: '每日清单',
        dailyPlaceholder: '添加每天要做的事…',
        dailyAdd: '添加',
        dailyEmpty: '还没有每日任务',
        dailyProgress: '{done}/{total}',
        color: '颜色',
        colorDefault: '默认',
        daysUnit: '天',
        weekdays: '日,一,二,三,四,五,六',
      },
      en: {
        panel: 'Agenda',
        title: 'Agenda & work orders',
        subtitle: 'Calendar, agenda and work orders in one place',
        new: 'New',
        newAgenda: 'New entry',
        newOrder: 'New work order',
        save: 'Save',
        saving: 'Saving…',
        cancel: 'Cancel',
        delete: 'Delete',
        edit: 'Edit',
        close: 'Close',
        today: 'Today',
        prevMonth: 'Previous month',
        nextMonth: 'Next month',
        tabCalendar: 'Calendar',
        tabList: 'Agenda',
        tabOrders: 'Work orders',
        tabSync: 'Subscribe',
        statToday: 'Today',
        statTodo: 'To do',
        statDoing: 'In progress',
        statOverdue: 'Overdue',
        search: 'Search title, notes, order no.…',
        filterAll: 'All',
        statusTodo: 'To do',
        statusDoing: 'In progress',
        statusDone: 'Done',
        priorityLow: 'Low',
        priorityNormal: 'Normal',
        priorityHigh: 'High',
        priorityUrgent: 'Urgent',
        kindAgenda: 'Entry',
        kindWorkorder: 'Work order',
        fieldKind: 'Type',
        fieldTitle: 'Title',
        fieldDate: 'Date',
        fieldTime: 'Time',
        fieldEndTime: 'Ends',
        fieldAllDay: 'All day',
        fieldStatus: 'Status',
        fieldPriority: 'Priority',
        fieldCategory: 'Category',
        fieldNotes: 'Notes',
        fieldRemind: 'Reminder',
        fieldCode: 'Order no.',
        fieldAssignee: 'Assignee',
        fieldProject: 'Project',
        fieldCustomer: 'Customer',
        fieldProgress: 'Progress',
        remindNone: 'No reminder',
        remind10: '10 minutes before',
        remind30: '30 minutes before',
        remind60: '1 hour before',
        remind1440: '1 day before',
        emptyDay: 'Nothing scheduled',
        emptyList: 'No entries yet. Use “New” to add the first one.',
        emptyOrders: 'No work orders yet. Create one to start tracking.',
        emptyFilter: 'No matching records',
        selectedDay: 'That day',
        addOnDay: 'Add',
        unscheduled: 'Unscheduled',
        dayToday: 'Today',
        dayTomorrow: 'Tomorrow',
        dayYesterday: 'Yesterday',
        syncTitle: 'Calendar subscription',
        syncIntro: 'Publish the agenda as an iCalendar feed for Google Calendar, Outlook or Apple Calendar, or export an .ics file.',
        copy: 'Copy',
        copied: 'Copied',
        open: 'Open',
        importIcs: 'Import .ics file',
        importUrl: 'Import from URL',
        importPlaceholder: 'https://example.com/calendar.ics',
        importBtn: 'Import',
        exportIcs: 'Export .ics',
        googleHint: 'Google Calendar: Other calendars → From URL',
        outlookHint: 'Outlook: Add calendar → Subscribe from web',
        appleHint: 'Apple Calendar: File → New Calendar Subscription',
        localMode: 'Local mode: host bridge unavailable, data stays in this browser',
        serverMode: 'Connected to host; changes are written to the shared data file',
        loading: 'Connecting to host…',
        dataFile: 'Data file',
        danger: 'Clear all data',
        clearConfirm: 'Delete every entry, work order and daily task? This cannot be undone.',
        deleteConfirm: 'Delete this record?',
        confirm: 'Confirm',
        toastSaved: 'Saved',
        toastDeleted: 'Deleted',
        toastImported: 'Imported {n}',
        toastImportEmpty: 'No events found',
        toastError: 'Operation failed',
        toastLocal: 'Host bridge unavailable — local mode',
        toastCleared: 'Cleared',
        total: '{n} total',
        openOrders: '{n} open',
        progressLabel: 'Progress {n}%',
        due: 'Due',
        titleRequired: 'A title is required',
        dateRequired: 'Pick a date',
        lunar: 'Lunar',
        countdown: 'Countdown',
        countdownMonth: '{month} · {d} days left',
        countdownOpen: '{n} open',
        countdownPick: 'Pick an open entry',
        countdownNearest: 'Nearest open',
        countdownDays: '“{title}” · {d}d {h}h',
        countdownHours: '“{title}” · {h}h {m}m',
        countdownToday: '“{title}” today at {time}',
        countdownOverdue: '“{title}” is {d} days overdue',
        countdownNone: 'Nothing open',
        countdownEnded: 'This month has ended',
        daily: 'Daily checklist',
        dailyPlaceholder: 'Add a daily task…',
        dailyAdd: 'Add',
        dailyEmpty: 'No daily tasks yet',
        dailyProgress: '{done}/{total}',
        color: 'Colour',
        colorDefault: 'Default',
        daysUnit: 'days',
        weekdays: 'Sun,Mon,Tue,Wed,Thu,Fri,Sat',
      },
      fr: {
        panel: 'Agenda',
        title: 'Agenda et ordres de travail',
        subtitle: 'Calendrier, agenda et ordres de travail au même endroit',
        new: 'Nouveau',
        newAgenda: 'Nouvelle entrée',
        newOrder: 'Nouvel ordre',
        save: 'Enregistrer',
        saving: 'Enregistrement…',
        cancel: 'Annuler',
        delete: 'Supprimer',
        edit: 'Modifier',
        close: 'Fermer',
        today: "Aujourd'hui",
        prevMonth: 'Mois précédent',
        nextMonth: 'Mois suivant',
        tabCalendar: 'Calendrier',
        tabList: 'Agenda',
        tabOrders: 'Ordres',
        tabSync: 'Abonnement',
        statToday: "Aujourd'hui",
        statTodo: 'À faire',
        statDoing: 'En cours',
        statOverdue: 'En retard',
        search: 'Rechercher titre, notes, n° d’ordre…',
        filterAll: 'Tous',
        statusTodo: 'À faire',
        statusDoing: 'En cours',
        statusDone: 'Terminé',
        priorityLow: 'Basse',
        priorityNormal: 'Normale',
        priorityHigh: 'Haute',
        priorityUrgent: 'Urgente',
        kindAgenda: 'Entrée',
        kindWorkorder: 'Ordre de travail',
        fieldKind: 'Type',
        fieldTitle: 'Titre',
        fieldDate: 'Date',
        fieldTime: 'Heure',
        fieldEndTime: 'Fin',
        fieldAllDay: 'Toute la journée',
        fieldStatus: 'Statut',
        fieldPriority: 'Priorité',
        fieldCategory: 'Catégorie',
        fieldNotes: 'Notes',
        fieldRemind: 'Rappel',
        fieldCode: 'N° d’ordre',
        fieldAssignee: 'Responsable',
        fieldProject: 'Projet',
        fieldCustomer: 'Client',
        fieldProgress: 'Progression',
        remindNone: 'Aucun rappel',
        remind10: '10 minutes avant',
        remind30: '30 minutes avant',
        remind60: '1 heure avant',
        remind1440: '1 jour avant',
        emptyDay: 'Rien de prévu',
        emptyList: 'Aucune entrée. Utilisez « Nouveau » pour commencer.',
        emptyOrders: 'Aucun ordre de travail. Créez-en un pour suivre son avancement.',
        emptyFilter: 'Aucun résultat',
        selectedDay: 'Ce jour-là',
        addOnDay: 'Ajouter',
        unscheduled: 'Sans date',
        dayToday: "Aujourd'hui",
        dayTomorrow: 'Demain',
        dayYesterday: 'Hier',
        syncTitle: 'Abonnement calendrier',
        syncIntro: 'Publiez l’agenda comme flux iCalendar pour Google Agenda, Outlook ou Apple Calendrier, ou exportez un fichier .ics.',
        copy: 'Copier',
        copied: 'Copié',
        open: 'Ouvrir',
        importIcs: 'Importer un fichier .ics',
        importUrl: 'Importer depuis une URL',
        importPlaceholder: 'https://example.com/calendar.ics',
        importBtn: 'Importer',
        exportIcs: 'Exporter .ics',
        googleHint: 'Google Agenda : Autres agendas → À partir de l’URL',
        outlookHint: 'Outlook : Ajouter un calendrier → S’abonner à partir du Web',
        appleHint: 'Calendrier : Fichier → Nouvel abonnement à un calendrier',
        localMode: 'Mode local : le pont hôte est indisponible, les données restent dans ce navigateur',
        serverMode: 'Connecté à l’hôte ; les modifications sont écrites dans le fichier partagé',
        loading: 'Connexion à l’hôte…',
        dataFile: 'Fichier de données',
        danger: 'Effacer toutes les données',
        clearConfirm: 'Supprimer toutes les entrées, tous les ordres et toutes les tâches quotidiennes ? Action irréversible.',
        deleteConfirm: 'Supprimer cet enregistrement ?',
        confirm: 'Confirmer',
        toastSaved: 'Enregistré',
        toastDeleted: 'Supprimé',
        toastImported: '{n} importés',
        toastImportEmpty: 'Aucun événement trouvé',
        toastError: 'Échec de l’opération',
        toastLocal: 'Pont hôte indisponible — mode local',
        toastCleared: 'Effacé',
        total: '{n} au total',
        openOrders: '{n} en cours',
        progressLabel: 'Progression {n} %',
        due: 'Échéance',
        titleRequired: 'Le titre est obligatoire',
        dateRequired: 'Choisissez une date',
        lunar: 'Lunaire',
        countdown: 'Compte à rebours',
        countdownMonth: '{month} · {d} jours restants',
        countdownOpen: '{n} en cours',
        countdownPick: 'Choisir une entrée',
        countdownNearest: 'La plus proche',
        countdownDays: '« {title} » · {d} j {h} h',
        countdownHours: '« {title} » · {h} h {m} min',
        countdownToday: '« {title} » aujourd’hui à {time}',
        countdownOverdue: '« {title} » en retard de {d} j',
        countdownNone: 'Rien en cours',
        countdownEnded: 'Ce mois est terminé',
        daily: 'Liste quotidienne',
        dailyPlaceholder: 'Ajouter une tâche quotidienne…',
        dailyAdd: 'Ajouter',
        dailyEmpty: 'Aucune tâche quotidienne',
        dailyProgress: '{done}/{total}',
        color: 'Couleur',
        colorDefault: 'Par défaut',
        daysUnit: 'jours',
        weekdays: 'dim,lun,mar,mer,jeu,ven,sam',
      },
    }

    function localeTag() {
      const lang = (document.documentElement.lang || navigator.language || 'en').toLowerCase()
      if (lang.startsWith('fr')) return 'fr-FR'
      if (lang.startsWith('zh')) return 'zh-CN'
      if (lang.startsWith('en')) return 'en-GB'
      return lang
    }

    function pad(number) {
      return String(number).padStart(2, '0')
    }

    function dayKey(date) {
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
    }

    function todayKey() {
      return dayKey(new Date())
    }

    function parseDayKey(key) {
      const [year, month, day] = String(key).split('-').map(Number)
      return new Date(year, month - 1, day)
    }

    function itemDay(item) {
      return item && typeof item.start === 'string' && item.start.length >= 10 ? item.start.slice(0, 10) : ''
    }

    function itemTime(item) {
      return item && !item.allDay && typeof item.start === 'string' && item.start.length > 10 ? item.start.slice(11, 16) : ''
    }

    function relativeDay(key, t) {
      const today = todayKey()
      if (key === today) return t('dayToday')
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      if (key === dayKey(tomorrow)) return t('dayTomorrow')
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      if (key === dayKey(yesterday)) return t('dayYesterday')
      return ''
    }

    function formatDay(key, style = 'long') {
      if (!key) return ''
      const options = style === 'short'
        ? { month: 'numeric', day: 'numeric' }
        : { weekday: 'short', month: 'long', day: 'numeric' }
      try {
        return new Intl.DateTimeFormat(localeTag(), options).format(parseDayKey(key))
      } catch {
        return key
      }
    }

    function formatMonth(date) {
      try {
        return new Intl.DateTimeFormat(localeTag(), { year: 'numeric', month: 'long' }).format(date)
      } catch {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
      }
    }

    const LUNAR_DAYS = [
      '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
      '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
      '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
    ]
    let lunarFormatter = null
    const lunarCache = new Map()

    /** Chinese lunar date through the platform's Chinese calendar. */
    function lunarOf(date) {
      try {
        if (!lunarFormatter) {
          lunarFormatter = new Intl.DateTimeFormat('zh-CN-u-ca-chinese', { month: 'long', day: 'numeric' })
        }
        const parts = lunarFormatter.formatToParts(date)
        const month = (parts.find((part) => part.type === 'month') || {}).value || ''
        const dayNumber = Number((parts.find((part) => part.type === 'day') || {}).value)
        if (!month || !Number.isFinite(dayNumber) || dayNumber < 1) return null
        const dayName = LUNAR_DAYS[dayNumber - 1] || `${dayNumber}日`
        return {
          month,
          day: dayNumber,
          dayName,
          label: `${month}${dayName}`,
          cell: dayNumber === 1 ? month : dayName,
        }
      } catch {
        return null
      }
    }

    /** Cached lunar label for a `YYYY-MM-DD` key. */
    function lunarForDay(key) {
      if (!key) return null
      if (lunarCache.has(key)) return lunarCache.get(key)
      const value = lunarOf(parseDayKey(key))
      if (lunarCache.size > 500) lunarCache.clear()
      lunarCache.set(key, value)
      return value
    }

    const DEFAULT_AGENDA_COLOR = '#4d6bfe'
    const DEFAULT_ORDER_COLOR = '#f59e0b'
    const COLOR_PRESETS = ['#4d6bfe', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#64748b']

    /** Effective colour of an entry (explicit choice, else its kind default). */
    function colorOf(item) {
      if (item && /^#[0-9a-f]{6}$/i.test(item.color || '')) return item.color
      return item && item.kind === 'workorder' ? DEFAULT_ORDER_COLOR : DEFAULT_AGENDA_COLOR
    }

    function startDateOf(item) {
      const key = itemDay(item)
      if (!key) return null
      const date = parseDayKey(key)
      if (!item.allDay && item.start.length > 10) {
        date.setHours(Number(item.start.slice(11, 13)), Number(item.start.slice(14, 16)), 0, 0)
      } else {
        date.setHours(23, 59, 59, 0)
      }
      return date
    }

    function formatCountdown(item, now, t) {
      const target = startDateOf(item)
      if (!target) return ''
      const title = item.title.length > 18 ? `${item.title.slice(0, 17)}…` : item.title
      const diff = target.getTime() - now.getTime()
      if (diff >= 0) {
        const days = Math.floor(diff / 86400000)
        const hours = Math.floor((diff % 86400000) / 3600000)
        if (days > 0) return t('countdownDays', { title, d: days, h: hours })
        const minutes = Math.max(0, Math.floor((diff % 3600000) / 60000))
        if (hours > 0) return t('countdownHours', { title, h: hours, m: minutes })
        return t('countdownToday', { title, time: `${pad(target.getHours())}:${pad(target.getMinutes())}` })
      }
      const days = Math.max(1, Math.ceil(-diff / 86400000))
      return t('countdownOverdue', { title, d: days })
    }

    function monthCells(cursor) {
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1)
      const offset = first.getDay()
      const start = new Date(first)
      start.setDate(first.getDate() - offset)
      const cells = []
      for (let index = 0; index < 42; index += 1) {
        const date = new Date(start)
        date.setDate(start.getDate() + index)
        cells.push(date)
      }
      return cells
    }

    function weekdayLabels(t) {
      const names = t('weekdays').split(',')
      if (names.length === 7) return names
      return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    }

    function sortItems(items) {
      const rank = { doing: 0, todo: 1, done: 2 }
      return [...items].sort((left, right) => {
        const a = left.start || '9999-12-31'
        const b = right.start || '9999-12-31'
        if (a !== b) return a < b ? -1 : 1
        return (rank[left.status] ?? 3) - (rank[right.status] ?? 3)
      })
    }

    function newId() {
      return `ag_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
    }

    function sanitizeItem(input) {
      const kind = input.kind === 'workorder' ? 'workorder' : 'agenda'
      const status = ['todo', 'doing', 'done'].includes(input.status) ? input.status : 'todo'
      const priority = ['low', 'normal', 'high', 'urgent'].includes(input.priority) ? input.priority : 'normal'
      const start = typeof input.start === 'string' ? input.start.slice(0, 16) : ''
      const allDay = Boolean(input.allDay) || start.length === 10
      const color = /^#[0-9a-f]{6}$/i.test(input.color || '') ? String(input.color).toLowerCase() : ''
      return {
        id: input.id || newId(),
        kind,
        title: String(input.title || '').trim().slice(0, 200),
        notes: String(input.notes || '').slice(0, 8000),
        start,
        end: typeof input.end === 'string' ? input.end.slice(0, 16) : '',
        allDay,
        status,
        priority,
        category: String(input.category || '').slice(0, 60),
        color,
        remindMinutes: typeof input.remindMinutes === 'number' ? input.remindMinutes : null,
        workOrder: kind === 'workorder'
          ? {
              code: input.workOrder?.code || '',
              assignee: input.workOrder?.assignee || '',
              project: input.workOrder?.project || '',
              customer: input.workOrder?.customer || '',
              progress: Number.isFinite(Number(input.workOrder?.progress)) ? Math.max(0, Math.min(100, Math.round(Number(input.workOrder.progress)))) : 0,
            }
          : undefined,
        uid: input.uid,
        source: input.source,
        createdAt: input.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    }

    function sanitizeDaily(input) {
      const title = String(input.title || '').trim().slice(0, 120)
      if (!title) return null
      return {
        id: input.id || `dy_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        title,
        createdAt: input.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    }

    function normalizeDailyDone(raw, daily) {
      const known = new Set(daily.map((task) => task.id))
      const out = {}
      if (!raw || typeof raw !== 'object') return out
      for (const [day, ids] of Object.entries(raw)) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Array.isArray(ids)) continue
        const kept = [...new Set(ids.filter((id) => known.has(id)))]
        if (kept.length > 0) out[day] = kept
      }
      return out
    }

    function applyLocal(state, op) {
      const items = [...(state.items || [])]
      const daily = [...(state.daily || [])]
      const dailyDone = { ...(state.dailyDone || {}) }
      const now = new Date().toISOString()
      if (op.op === 'add') {
        items.push(sanitizeItem({ ...op.item, createdAt: now }))
      } else if (op.op === 'update') {
        const index = items.findIndex((item) => item.id === op.id)
        if (index >= 0) items[index] = sanitizeItem({ ...items[index], ...op.patch })
      } else if (op.op === 'status') {
        const index = items.findIndex((item) => item.id === op.id)
        if (index >= 0) {
          const patch = { status: op.status }
          if (op.status === 'done' && items[index].kind === 'workorder') {
            patch.workOrder = { ...items[index].workOrder, progress: 100 }
          }
          items[index] = sanitizeItem({ ...items[index], ...patch })
        }
      } else if (op.op === 'delete') {
        const index = items.findIndex((item) => item.id === op.id)
        if (index >= 0) items.splice(index, 1)
      } else if (op.op === 'import') {
        const seenUid = new Set(items.map((item) => item.uid).filter(Boolean))
        const seenSignature = new Set(items.map((item) => `${item.title}|${item.start}`))
        for (const draft of op.items || []) {
          const candidate = sanitizeItem({ ...draft, source: draft.source || 'import' })
          if (!candidate.title) continue
          if (candidate.uid && seenUid.has(candidate.uid)) continue
          if (!candidate.uid && seenSignature.has(`${candidate.title}|${candidate.start}`)) continue
          items.push(candidate)
          if (candidate.uid) seenUid.add(candidate.uid)
          seenSignature.add(`${candidate.title}|${candidate.start}`)
        }
      } else if (op.op === 'dailyAdd') {
        const task = sanitizeDaily({ title: op.title })
        if (task) daily.push(task)
      } else if (op.op === 'dailyUpdate') {
        const index = daily.findIndex((task) => task.id === op.id)
        if (index >= 0) daily[index] = sanitizeDaily({ ...daily[index], title: op.title }) || daily[index]
      } else if (op.op === 'dailyDelete') {
        const index = daily.findIndex((task) => task.id === op.id)
        if (index >= 0) {
          const [removed] = daily.splice(index, 1)
          for (const [day, ids] of Object.entries(dailyDone)) {
            if (Array.isArray(ids) && ids.includes(removed.id)) {
              dailyDone[day] = ids.filter((id) => id !== removed.id)
              if (dailyDone[day].length === 0) delete dailyDone[day]
            }
          }
        }
      } else if (op.op === 'dailyToggle') {
        const task = daily.find((entry) => entry.id === op.id)
        const day = typeof op.date === 'string' ? op.date : ''
        if (task && /^\d{4}-\d{2}-\d{2}$/.test(day)) {
          const done = new Set(Array.isArray(dailyDone[day]) ? dailyDone[day] : [])
          if (done.has(task.id)) done.delete(task.id)
          else done.add(task.id)
          if (done.size > 0) dailyDone[day] = [...done]
          else delete dailyDone[day]
        }
      } else if (op.op === 'clear') {
        items.length = 0
        daily.length = 0
        for (const day of Object.keys(dailyDone)) delete dailyDone[day]
      }
      return {
        version: 1,
        updatedAt: now,
        items: sortItems(items),
        daily,
        dailyDone: normalizeDailyDone(dailyDone, daily),
      }
    }

    function readLocal() {
      try {
        const raw = JSON.parse(localStorage.getItem(LS_STATE) || 'null')
        if (raw && Array.isArray(raw.items)) {
          const daily = Array.isArray(raw.daily) ? raw.daily.map(sanitizeDaily).filter(Boolean) : []
          return {
            version: 1,
            items: raw.items.map(sanitizeItem),
            daily,
            dailyDone: normalizeDailyDone(raw.dailyDone, daily),
          }
        }
      } catch {
        /* ignore */
      }
      return { version: 1, items: [], daily: [], dailyDone: {} }
    }

    function writeLocal(state) {
      try {
        localStorage.setItem(LS_STATE, JSON.stringify({
          version: 1,
          items: state.items,
          daily: state.daily || [],
          dailyDone: state.dailyDone || {},
        }))
      } catch {
        /* quota or privacy mode */
      }
    }

    async function fetchState() {
      const response = await fetch(`${API}/api/state`, { cache: 'no-store', headers: { accept: 'application/json' } })
      if (!response.ok) throw new Error(`http ${response.status}`)
      const payload = await response.json()
      if (!payload || payload.ok !== true || !payload.state) throw new Error('invalid payload')
      return payload
    }

    async function postOp(op) {
      const response = await fetch(`${API}/api/op`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(op),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok || !payload || payload.ok !== true) throw new Error(payload?.error || `http ${response.status}`)
      return payload
    }

    async function postImport(payload) {
      const response = await fetch(`${API}/api/import`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok || !body || body.ok !== true) throw new Error(body?.error || `http ${response.status}`)
      return body
    }

    function unfoldIcs(text) {
      return String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n[ \t]/g, '')
    }

    function icsUnescape(value) {
      return String(value || '').replace(/\\n/gi, '\n').replace(/\\,/g, ',').replace(/\\;/g, ';').replace(/\\\\/g, '\\')
    }

    function parseIcsDate(value, isDate) {
      const text = String(value || '').trim()
      if (isDate) {
        const match = /^(\d{4})(\d{2})(\d{2})/.exec(text)
        return match ? `${match[1]}-${match[2]}-${match[3]}` : ''
      }
      if (/Z$/.test(text)) {
        const match = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/.exec(text)
        if (!match) return ''
        const date = new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], +match[4], +match[5]))
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
      }
      const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/.exec(text)
      if (!match) return ''
      return match[4] ? `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}` : `${match[1]}-${match[2]}-${match[3]}`
    }

    function parseIcsClient(text) {
      const drafts = []
      let block = null
      for (const rawLine of unfoldIcs(text).split('\n')) {
        const line = rawLine.trimEnd()
        if (line === 'BEGIN:VEVENT') {
          block = {}
          continue
        }
        if (line === 'END:VEVENT') {
          if (block && block.title && block.start) {
            drafts.push({
              kind: 'agenda',
              title: block.title.slice(0, 200),
              notes: block.notes || '',
              start: block.start,
              end: block.end || '',
              allDay: Boolean(block.allDay),
              status: 'todo',
              priority: 'normal',
              color: /^#[0-9a-f]{6}$/i.test(block.color || '') ? block.color.toLowerCase() : '',
              uid: block.uid,
              source: 'import',
            })
          }
          block = null
          continue
        }
        if (!block) continue
        const colon = line.indexOf(':')
        if (colon < 0) continue
        const left = line.slice(0, colon)
        const value = line.slice(colon + 1)
        const name = left.split(';')[0].toUpperCase()
        const isDate = /VALUE=DATE(;|$)/.test(left)
        if (name === 'SUMMARY') block.title = icsUnescape(value)
        else if (name === 'DESCRIPTION') block.notes = icsUnescape(value)
        else if (name === 'UID') block.uid = value.trim()
        else if (name === 'COLOR') block.color = value.trim()
        else if (name === 'DTSTART') {
          block.start = parseIcsDate(value, isDate)
          block.allDay = isDate
        } else if (name === 'DTEND') block.end = parseIcsDate(value, isDate)
      }
      return drafts
    }

    function icsEscape(value) {
      return String(value || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
    }

    function icsFold(line) {
      if (line.length <= 73) return line
      const parts = []
      let rest = line
      let first = true
      while (rest.length > 0) {
        const limit = first ? 73 : 72
        parts.push((first ? '' : ' ') + rest.slice(0, limit))
        rest = rest.slice(limit)
        first = false
      }
      return parts.join('\r\n')
    }

    function buildIcsClient(items) {
      const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//DeepSeek Harness//dsh-agenda 1.0//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'X-WR-CALNAME:DSH Agenda',
      ]
      const stamp = `${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`
      for (const item of sortItems(items.filter((entry) => entry.start))) {
        lines.push('BEGIN:VEVENT')
        lines.push(`UID:${icsEscape(item.uid || `${item.id}@dsh-agenda`)}`)
        lines.push(`DTSTAMP:${stamp}`)
        if (item.allDay || item.start.length === 10) {
          lines.push(`DTSTART;VALUE=DATE:${item.start.replace(/-/g, '')}`)
        } else {
          lines.push(`DTSTART:${item.start.replace(/-/g, '').replace(':', '')}00`)
        }
        lines.push(`SUMMARY:${icsEscape(item.title)}`)
        if (item.notes) lines.push(`DESCRIPTION:${icsEscape(item.notes)}`)
        if (item.category) lines.push(`CATEGORIES:${icsEscape(item.category)}`)
        if (item.color) lines.push(`COLOR:${item.color}`)
        lines.push('STATUS:CONFIRMED')
        lines.push(`X-DSH-STATUS:${item.status}`)
        lines.push('END:VEVENT')
      }
      lines.push('END:VCALENDAR')
      return `${lines.map(icsFold).join('\r\n')}\r\n`
    }

    function downloadIcs(items) {
      const blob = new Blob([buildIcsClient(items)], { type: 'text/calendar;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'dsh-agenda.ics'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
    }

    function copyText(value) {
      if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(value).catch(() => false)
      try {
        const area = document.createElement('textarea')
        area.value = value
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        area.remove()
        return Promise.resolve(true)
      } catch {
        return Promise.resolve(false)
      }
    }

    const ICONS = {
      calendar: 'M7 3v3M17 3v3M4 9h16M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
      plus: 'M12 5v14M5 12h14',
      chevronLeft: 'm14 6-6 6 6 6',
      chevronRight: 'm10 6 6 6-6 6',
      check: 'm5 12 5 5 9-10',
      trash: 'M5 7h14M9 7V5h6v2M7 7l1 13h8l1-13',
      edit: 'M4 20h4l11-11-4-4L4 16v4Z',
      search: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM21 21l-5-5',
      link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
      download: 'M12 4v12m0 0-5-5m5 5 5-5M5 20h14',
      upload: 'M12 20V8m0 0-5 5m5-5 5 5M5 4h14',
      close: 'M6 6l12 12M18 6 6 18',
      clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
      dot: 'M12 12h.01',
    }

    function Icon({ name, size = 16 }) {
      const path = ICONS[name]
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, h('path', { d: path }))
    }

    function AgendaGlyph({ size = 20 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
        h('rect', { x: 3.5, y: 5, width: 17, height: 15.5, rx: 2.4 }),
        h('path', { d: 'M3.5 9.6h17M8 3.5v3.2M16 3.5v3.2' }),
        h('path', { d: 'M7.4 13.2h2.4M7.4 16.6h2.4M12.1 13.2h4.5M12.1 16.6h3' }),
      )
    }

    const CSS = `
.dsa-root{--dsa-ink:var(--dsw-alias-label-primary,#171717);--dsa-mute:var(--dsw-alias-label-secondary,#6b6b6b);--dsa-line:var(--dsw-alias-border-l1,rgba(127,127,127,.22));--dsa-line-strong:var(--dsw-alias-border-l2,rgba(127,127,127,.42));--dsa-bg:var(--dsw-alias-bg-base,#fff);--dsa-panel:var(--dsw-alias-bg-layer-1,#fafafa);--dsa-panel2:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.09));--dsa-accent:var(--dsw-alias-brand-primary,#4d6bfe);--dsa-solid:#3b5bdb;--dsa-solid-hover:#4c6ef5;--dsa-ok:#1f9d55;--dsa-warn:#b7791f;--dsa-bad:#d14343;box-sizing:border-box;height:100%;min-height:0;overflow:auto;padding:22px 26px 44px;color:var(--dsa-ink);font:inherit;line-height:1.5}
.dsa-root *,.dsa-root *::before,.dsa-root *::after{box-sizing:border-box}
.dsa-head{display:flex;align-items:flex-start;gap:12px;min-width:0}
.dsa-head-glyph{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:11px;border:1px solid var(--dsa-line);background:var(--dsa-panel2);color:var(--dsa-accent);flex:none}
.dsa-head-text{min-width:0;flex:1}
.dsa-head-text h1{margin:0;font-size:1.16em;font-weight:600;letter-spacing:.01em}
.dsa-head-text p{margin:3px 0 0;color:var(--dsa-mute);font-size:.86em;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsa-pill{display:inline-flex;align-items:center;gap:6px;padding:1px 8px;border:1px solid var(--dsa-line);border-radius:999px;font-size:.8em;color:var(--dsa-mute);white-space:nowrap}
.dsa-pill.is-ok{color:var(--dsa-ok);border-color:color-mix(in srgb,var(--dsa-ok) 40%,var(--dsa-line))}
.dsa-pill.is-warn{color:var(--dsa-warn);border-color:color-mix(in srgb,var(--dsa-warn) 40%,var(--dsa-line))}
.dsa-pill i{width:6px;height:6px;border-radius:50%;background:currentColor;display:block}
.dsa-head-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.dsa-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-size:.9em;line-height:1;border:1px solid var(--dsa-line);background:var(--dsa-panel2);color:var(--dsa-ink);border-radius:8px;padding:8px 12px;min-height:34px;cursor:pointer;white-space:nowrap;transition:background .14s,border-color .14s,opacity .14s}
.dsa-btn:hover:not(:disabled){border-color:var(--dsa-line-strong);background:color-mix(in srgb,var(--dsa-ink) 6%,var(--dsa-panel2))}
.dsa-btn:focus-visible{outline:2px solid color-mix(in srgb,var(--dsa-accent) 60%,transparent);outline-offset:1px}
.dsa-btn:disabled{opacity:.45;cursor:not-allowed}
.dsa-btn-primary{background:var(--dsa-solid);border-color:var(--dsa-solid);color:#fff;font-weight:600}
.dsa-btn-primary:hover:not(:disabled){background:var(--dsa-solid-hover);border-color:var(--dsa-solid-hover)}
.dsa-btn-ghost{background:transparent}
.dsa-btn-danger{color:var(--dsa-bad);border-color:color-mix(in srgb,var(--dsa-bad) 40%,var(--dsa-line));background:transparent}
.dsa-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsa-bad) 10%,transparent)}
.dsa-btn-sm{min-height:28px;padding:4px 9px;font-size:.84em;border-radius:7px}
.dsa-icon-btn{width:30px;height:30px;padding:0;border-radius:7px;color:var(--dsa-mute)}
.dsa-icon-btn:hover{color:var(--dsa-ink)}
.dsa-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:16px 0 4px}
.dsa-stat{border:1px solid var(--dsa-line);border-radius:10px;background:var(--dsa-panel);padding:9px 12px;min-width:0}
.dsa-stat b{display:block;font-size:1.18em;font-weight:600;line-height:1.25}
.dsa-stat span{display:block;font-size:.8em;color:var(--dsa-mute);margin-top:1px}
.dsa-stat.is-bad b{color:var(--dsa-bad)}
.dsa-stat.is-warn b{color:var(--dsa-warn)}
.dsa-tabs{display:flex;gap:2px;margin:14px 0 0;border-bottom:1px solid var(--dsa-line);overflow-x:auto;scrollbar-width:none}
.dsa-tabs::-webkit-scrollbar{display:none}
.dsa-tabs button{appearance:none;border:0;background:transparent;color:var(--dsa-mute);font:inherit;font-size:.92em;padding:9px 12px 10px;border-bottom:2px solid transparent;margin-bottom:-1px;cursor:pointer;white-space:nowrap}
.dsa-tabs button:hover{color:var(--dsa-ink)}
.dsa-tabs button[aria-selected="true"]{color:var(--dsa-ink);border-bottom-color:var(--dsa-accent);font-weight:600}
.dsa-body{padding-top:18px;min-width:0}
.dsa-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.dsa-month{font-size:1.02em;font-weight:600;min-width:150px}
.dsa-spacer{flex:1}
.dsa-search{position:relative;min-width:180px;flex:1;max-width:340px}
.dsa-search svg{position:absolute;left:9px;top:50%;transform:translateY(-50%);color:var(--dsa-mute)}
.dsa-search input{width:100%;padding:7px 10px 7px 32px}
.dsa-root input,.dsa-root select,.dsa-root textarea{font:inherit;font-size:.9em;color:var(--dsa-ink);background:var(--dsa-panel2);border:1px solid var(--dsa-line);border-radius:8px;padding:7px 10px;max-width:100%}
.dsa-root input:focus-visible,.dsa-root select:focus-visible,.dsa-root textarea:focus-visible{outline:2px solid color-mix(in srgb,var(--dsa-accent) 55%,transparent);outline-offset:1px;border-color:transparent}
.dsa-root select{cursor:pointer}
.dsa-seg{display:inline-flex;border:1px solid var(--dsa-line);border-radius:8px;overflow:hidden;background:var(--dsa-panel)}
.dsa-seg button{appearance:none;border:0;border-right:1px solid var(--dsa-line);background:transparent;color:var(--dsa-mute);font:inherit;font-size:.84em;padding:7px 10px;cursor:pointer;white-space:nowrap}
.dsa-seg button:last-child{border-right:0}
.dsa-seg button[aria-pressed="true"]{background:var(--dsa-panel2);color:var(--dsa-ink);font-weight:600}
.dsa-cal-wrap{display:grid;grid-template-columns:minmax(0,1fr) 318px;gap:16px;align-items:start}
.dsa-side{display:flex;flex-direction:column;gap:12px;min-width:0}
.dsa-cal{border:1px solid var(--dsa-line);border-radius:12px;background:var(--dsa-panel);overflow:hidden}
.dsa-cal-head{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-bottom:1px solid var(--dsa-line);background:var(--dsa-panel2)}
.dsa-cal-head span{padding:8px 6px;text-align:center;font-size:.76em;letter-spacing:.04em;text-transform:uppercase;color:var(--dsa-mute)}
.dsa-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.dsa-cell{appearance:none;position:relative;border:0;border-right:1px solid var(--dsa-line);border-bottom:1px solid var(--dsa-line);background:transparent;color:inherit;font:inherit;text-align:left;padding:7px 7px 6px;min-height:96px;cursor:pointer;display:flex;flex-direction:column;gap:4px;min-width:0;overflow:hidden;transition:background .12s}
.dsa-cell:nth-child(7n){border-right:0}
.dsa-cell:nth-last-child(-n+7){border-bottom:0}
.dsa-cell:hover{background:color-mix(in srgb,var(--dsa-accent) 5%,transparent)}
.dsa-cell:focus-visible{outline:2px solid color-mix(in srgb,var(--dsa-accent) 60%,transparent);outline-offset:-2px}
.dsa-cell.is-out{opacity:.42}
.dsa-cell.is-selected{background:color-mix(in srgb,var(--dsa-accent) 9%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsa-accent) 45%,transparent)}
.dsa-cell-top{display:flex;align-items:center;justify-content:space-between;gap:4px;min-width:0}
.dsa-cell-lunar{font-size:.62em;line-height:1.2;color:var(--dsa-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:68%;letter-spacing:.01em}
.dsa-cell-num{display:inline-flex;align-self:flex-start;align-items:center;justify-content:center;min-width:22px;height:22px;padding:0 6px;border-radius:999px;font-size:.82em;color:var(--dsa-mute);font-variant-numeric:tabular-nums}
.dsa-cell.is-today .dsa-cell-num{background:var(--dsa-solid);color:#fff;font-weight:600}
.dsa-chip{display:flex;align-items:center;gap:4px;min-width:0;font-size:.74em;line-height:1.35;padding:2px 5px;border-radius:5px;background:color-mix(in srgb,var(--dsa-item-color,#4d6bfe) 16%,transparent);color:var(--dsa-ink);overflow:hidden}
.dsa-chip i{width:5px;height:5px;border-radius:50%;background:var(--dsa-item-color,#4d6bfe);flex:none}
.dsa-chip.k-workorder i{background:var(--dsa-warn)}
.dsa-chip.is-done{opacity:.5;text-decoration:line-through}
.dsa-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsa-chip-more{font-size:.72em;color:var(--dsa-mute);padding-left:3px}
.dsa-day{border:1px solid var(--dsa-line);border-radius:12px;background:var(--dsa-panel);padding:14px;min-width:0}
.dsa-day-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}
.dsa-day-head h3{margin:0;font-size:.98em;font-weight:600}
.dsa-day-head p{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:2px 0 0;font-size:.78em;color:var(--dsa-mute)}
.dsa-day-list{display:flex;flex-direction:column;gap:2px}
.dsa-row{display:flex;align-items:flex-start;gap:9px;padding:8px 6px 8px 10px;border-radius:8px;min-width:0;box-shadow:inset 3px 0 0 var(--dsa-item-color,transparent)}
.dsa-row:hover{background:var(--dsa-panel2)}
.dsa-check{appearance:none;width:17px;height:17px;margin:2px 0 0;border:1.6px solid var(--dsa-line-strong);border-radius:5px;background:transparent;cursor:pointer;flex:none;display:inline-flex;align-items:center;justify-content:center;color:#fff;padding:0}
.dsa-check[aria-checked="true"]{background:var(--dsa-ok);border-color:var(--dsa-ok)}
.dsa-check:focus-visible{outline:2px solid var(--dsa-accent);outline-offset:2px}
.dsa-row-main{flex:1;min-width:0}
.dsa-row-title{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:.92em;min-width:0}
.dsa-row-title strong{font-weight:500;overflow-wrap:anywhere}
.dsa-row.is-done .dsa-row-title strong{text-decoration:line-through;color:var(--dsa-mute)}
.dsa-row-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px;font-size:.76em;color:var(--dsa-mute)}
.dsa-row-actions{display:flex;gap:2px;opacity:0;transition:opacity .12s}
.dsa-row:hover .dsa-row-actions,.dsa-row:focus-within .dsa-row-actions{opacity:1}
.dsa-dot{width:7px;height:7px;border-radius:50%;flex:none;background:var(--dsa-mute)}
.dsa-dot.p-urgent{background:var(--dsa-bad)}
.dsa-dot.p-high{background:var(--dsa-warn)}
.dsa-dot.p-normal{background:var(--dsa-accent)}
.dsa-dot.p-low{background:var(--dsa-mute)}
.dsa-tag{font-size:.72em;padding:1px 6px;border-radius:4px;border:1px solid var(--dsa-line);color:var(--dsa-mute);white-space:nowrap}
.dsa-day-lunar{color:var(--dsa-mute);font-size:.94em;white-space:nowrap}
.dsa-countdown{border:1px solid var(--dsa-line);border-radius:10px;background:var(--dsa-panel2);padding:10px;display:flex;flex-direction:column;gap:6px;margin:0 0 12px;min-width:0}
.dsa-countdown-head{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:.78em;color:var(--dsa-mute);flex-wrap:wrap}
.dsa-countdown-head .dsa-pill{font-size:.94em}
.dsa-countdown-meta{font-size:.74em;color:var(--dsa-mute)}
.dsa-countdown-select{width:100%;font-size:.8em;padding:5px 8px;background:var(--dsa-panel);color:var(--dsa-ink);border:1px solid var(--dsa-line);border-radius:7px}
.dsa-countdown-value{font-size:.96em;font-weight:600;line-height:1.45;color:var(--dsa-ink);overflow-wrap:anywhere}
.dsa-daily{border:1px solid var(--dsa-line);border-radius:12px;background:var(--dsa-panel);padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.dsa-daily-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dsa-daily-head h3{margin:0;font-size:.95em;font-weight:600}
.dsa-daily-date{font-size:.75em;color:var(--dsa-mute);margin-top:-3px}
.dsa-daily-add{display:flex;gap:6px;align-items:center}
.dsa-daily-add input{flex:1;min-width:0;font-size:.84em;padding:6px 9px}
.dsa-daily-list{display:flex;flex-direction:column;gap:1px}
.dsa-daily-row{display:flex;align-items:center;gap:8px;padding:5px 4px;border-radius:7px;min-width:0}
.dsa-daily-row:hover{background:var(--dsa-panel2)}
.dsa-daily-row .dsa-check{margin-top:0}
.dsa-daily-title{flex:1;min-width:0;font-size:.88em;overflow-wrap:anywhere}
.dsa-daily-row.is-done .dsa-daily-title{text-decoration:line-through;color:var(--dsa-mute)}
.dsa-daily-del{opacity:0;color:var(--dsa-mute)}
.dsa-daily-row:hover .dsa-daily-del,.dsa-daily-row:focus-within .dsa-daily-del{opacity:1}
.dsa-daily-empty{margin:0;padding:6px 0 2px;font-size:.82em;color:var(--dsa-mute)}
.dsa-color-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.dsa-swatch{width:23px;height:23px;padding:0;border-radius:50%;border:2px solid transparent;cursor:pointer;outline-offset:2px}
.dsa-swatch[aria-pressed="true"]{border-color:var(--dsa-ink);box-shadow:0 0 0 2px var(--dsa-panel)}
.dsa-color-default{font:inherit;font-size:.78em;color:var(--dsa-mute);background:transparent;border:1px solid var(--dsa-line);border-radius:999px;padding:3px 9px;cursor:pointer;min-height:24px}
.dsa-color-default[aria-pressed="true"]{color:var(--dsa-ink);border-color:var(--dsa-ink)}
.dsa-form-field .dsa-color-row input.dsa-color-input{width:40px;min-width:40px;height:30px;padding:1px;background:transparent;border:1px solid var(--dsa-line);border-radius:6px;cursor:pointer}
.dsa-empty{padding:34px 16px;text-align:center;color:var(--dsa-mute);font-size:.9em}
.dsa-empty p{margin:0 0 12px}
.dsa-addrow{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:8px;padding:8px;border:1px dashed var(--dsa-line-strong);border-radius:8px;background:transparent;color:var(--dsa-mute);font:inherit;font-size:.84em;cursor:pointer}
.dsa-addrow:hover{color:var(--dsa-ink);border-color:var(--dsa-accent)}
.dsa-list{display:flex;flex-direction:column;gap:18px}
.dsa-group{border:1px solid var(--dsa-line);border-radius:12px;background:var(--dsa-panel);overflow:hidden}
.dsa-group-head{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--dsa-line);background:var(--dsa-panel2)}
.dsa-group-head h3{margin:0;font-size:.9em;font-weight:600}
.dsa-group-head span{font-size:.76em;color:var(--dsa-mute)}
.dsa-group-body{padding:4px 8px 8px}
.dsa-orders{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.dsa-card{border:1px solid var(--dsa-line);border-top:3px solid var(--dsa-item-color,var(--dsa-line));border-radius:12px;background:var(--dsa-panel);padding:14px;min-width:0;display:flex;flex-direction:column;gap:9px}
.dsa-card-top{display:flex;align-items:center;gap:8px;min-width:0}
.dsa-code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.78em;color:var(--dsa-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dsa-card h3{margin:0;font-size:.98em;font-weight:600;line-height:1.4;overflow-wrap:anywhere}
.dsa-card-meta{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.78em;color:var(--dsa-mute)}
.dsa-card-meta b{font-weight:500;color:var(--dsa-ink)}
.dsa-progress{display:flex;flex-direction:column;gap:5px}
.dsa-progress-top{display:flex;justify-content:space-between;font-size:.76em;color:var(--dsa-mute)}
.dsa-bar{height:5px;border-radius:999px;background:var(--dsa-panel2);overflow:hidden}
.dsa-bar i{display:block;height:100%;background:var(--dsa-accent);border-radius:999px;transition:width .18s}
.dsa-card-actions{display:flex;align-items:center;gap:6px;margin-top:2px}
.dsa-card-actions .dsa-spacer{flex:1}
.dsa-status{font-size:.74em;padding:1px 8px;border-radius:999px;border:1px solid var(--dsa-line);color:var(--dsa-mute);white-space:nowrap}
.dsa-status.s-doing{color:var(--dsa-accent);border-color:color-mix(in srgb,var(--dsa-accent) 40%,var(--dsa-line))}
.dsa-status.s-done{color:var(--dsa-ok);border-color:color-mix(in srgb,var(--dsa-ok) 40%,var(--dsa-line))}
.dsa-sync{display:flex;flex-direction:column;gap:14px;max-width:860px}
.dsa-panel{border:1px solid var(--dsa-line);border-radius:12px;background:var(--dsa-panel);padding:16px 18px;min-width:0}
.dsa-panel h2{margin:0 0 4px;font-size:1em;font-weight:600}
.dsa-panel p{margin:0;color:var(--dsa-mute);font-size:.88em;line-height:1.6}
.dsa-url{display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap}
.dsa-url input{flex:1;min-width:200px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.82em}
.dsa-hints{margin:12px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.dsa-hints li{font-size:.84em;color:var(--dsa-mute);padding-left:16px;position:relative}
.dsa-hints li::before{content:"";position:absolute;left:4px;top:.62em;width:4px;height:4px;border-radius:50%;background:var(--dsa-accent)}
.dsa-field-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 14px;margin-top:12px}
.dsa-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.dsa-field label{font-size:.8em;color:var(--dsa-mute)}
.dsa-field.is-wide{grid-column:1/-1}
.dsa-field input[type=file]{padding:6px;font-size:.84em}
.dsa-danger{margin-top:4px;padding-top:14px;border-top:1px solid var(--dsa-line);display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dsa-danger p{margin:0;flex:1;min-width:180px}
.dsa-mask{position:fixed;inset:0;z-index:2000;background:rgba(10,12,18,.55);display:flex;align-items:center;justify-content:center;padding:18px;backdrop-filter:blur(2px)}
.dsa-dialog{width:min(560px,100%);max-height:min(88vh,780px);overflow:auto;background:var(--dsa-bg);color:var(--dsa-ink);border:1px solid var(--dsa-line-strong);border-radius:14px;box-shadow:0 22px 60px rgba(0,0,0,.28);padding:20px}
.dsa-dialog-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:4px}
.dsa-dialog-head h2{margin:0;font-size:1.02em;font-weight:600}
.dsa-dialog-head p{margin:3px 0 0;font-size:.8em;color:var(--dsa-mute)}
.dsa-form{display:flex;flex-direction:column;gap:12px;margin-top:14px}
.dsa-form-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px}
.dsa-form-field{display:flex;flex-direction:column;gap:5px;min-width:0}
.dsa-form-field.is-wide{grid-column:1/-1}
.dsa-form-field label{font-size:.8em;color:var(--dsa-mute)}
.dsa-form-field input,.dsa-form-field select,.dsa-form-field textarea{width:100%}
.dsa-form-field textarea{min-height:76px;resize:vertical}
.dsa-inline{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dsa-inline label{display:inline-flex;align-items:center;gap:6px;font-size:.84em;color:var(--dsa-ink)}
.dsa-inline input[type=checkbox]{width:15px;height:15px;accent-color:var(--dsa-solid)}
.dsa-range{display:flex;align-items:center;gap:10px}
.dsa-range input[type=range]{flex:1;accent-color:var(--dsa-solid);padding:0;background:transparent;border:0}
.dsa-range b{font-variant-numeric:tabular-nums;font-size:.86em;min-width:42px;text-align:right}
.dsa-error{margin:0;color:var(--dsa-bad);font-size:.82em}
.dsa-dialog-actions{display:flex;align-items:center;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid var(--dsa-line);flex-wrap:wrap}
.dsa-dialog-actions .dsa-spacer{flex:1}
.dsa-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2100;background:#1f2329;color:#fff;border-radius:999px;padding:8px 16px;font-size:.86em;box-shadow:0 10px 30px rgba(0,0,0,.28);max-width:80vw;text-align:center}
.dsa-note{font-size:.78em;color:var(--dsa-mute);margin:8px 0 0;overflow-wrap:anywhere}
@media (max-width:980px){.dsa-cal-wrap{grid-template-columns:1fr}.dsa-side{order:-1}}
@media (max-width:720px){.dsa-root{padding:16px 14px 36px}.dsa-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.dsa-head{flex-wrap:wrap}.dsa-head-actions{width:100%;justify-content:flex-start}.dsa-form-row,.dsa-field-grid{grid-template-columns:1fr}.dsa-cell{min-height:72px;padding:5px}.dsa-cell-lunar{display:none}.dsa-chip{display:none}.dsa-chip:first-of-type{display:flex}}
`

    function StatusPill({ t, status }) {
      return h('span', { className: `dsa-status s-${status}` }, t(status === 'todo' ? 'statusTodo' : status === 'doing' ? 'statusDoing' : 'statusDone'))
    }

    function Check({ checked, onToggle, label }) {
      return h('button', {
        type: 'button',
        className: 'dsa-check',
        role: 'checkbox',
        'aria-checked': checked,
        'aria-label': label,
        onClick: onToggle,
      }, checked ? h(Icon, { name: 'check', size: 12 }) : null)
    }

    function Row({ t, item, onToggle, onEdit, onDelete, showDay }) {
      const time = itemTime(item)
      const day = itemDay(item)
      return h('div', {
        className: `dsa-row${item.status === 'done' ? ' is-done' : ''}`,
        style: { '--dsa-item-color': colorOf(item) },
      },
        h(Check, {
          checked: item.status === 'done',
          onToggle: () => onToggle(item),
          label: item.title,
        }),
        h('div', { className: 'dsa-row-main' },
          h('div', { className: 'dsa-row-title' },
            h('i', { className: `dsa-dot p-${item.priority}` }),
            h('strong', null, item.title),
            item.kind === 'workorder' ? h('span', { className: 'dsa-tag' }, t('kindWorkorder')) : null,
            item.category ? h('span', { className: 'dsa-tag' }, item.category) : null,
          ),
          h('div', { className: 'dsa-row-meta' },
            h('span', null, showDay && day ? `${formatDay(day, 'short')}${time ? ` · ${time}` : ''}` : (time || (day ? formatDay(day, 'short') : t('unscheduled')))),
            item.kind === 'workorder' && item.workOrder?.code ? h('span', null, item.workOrder.code) : null,
            item.kind === 'workorder' && item.workOrder?.assignee ? h('span', null, `@${item.workOrder.assignee}`) : null,
            item.kind === 'workorder' ? h('span', null, t('progressLabel', { n: item.workOrder?.progress ?? 0 })) : null,
            item.notes ? h('span', null, item.notes.split('\n')[0].slice(0, 60)) : null,
          ),
        ),
        h('div', { className: 'dsa-row-actions' },
          h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm dsa-icon-btn', title: t('edit'), 'aria-label': t('edit'), onClick: () => onEdit(item) }, h(Icon, { name: 'edit', size: 14 })),
          h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm dsa-icon-btn', title: t('delete'), 'aria-label': t('delete'), onClick: () => onDelete(item) }, h(Icon, { name: 'trash', size: 14 })),
        ),
      )
    }

    function Countdown({ t, items, cursor, now, pinnedId, setPinnedId }) {
      const monthKey = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}`
      const open = items.filter((item) => item.status !== 'done' && itemDay(item))
      const monthOpen = open.filter((item) => itemDay(item).slice(0, 7) === monthKey)
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const lastDay = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0)
      const daysLeft = Math.max(0, Math.round((lastDay.getTime() - todayStart.getTime()) / 86400000))
      const ended = lastDay.getTime() < todayStart.getTime()
      const future = open
        .filter((item) => startDateOf(item) && startDateOf(item).getTime() >= now.getTime())
        .sort((left, right) => (left.start < right.start ? -1 : 1))
      const target = open.find((item) => item.id === pinnedId) || future[0] || open[0] || null

      useEffect(() => {
        if (pinnedId && !items.some((item) => item.id === pinnedId && item.status !== 'done')) setPinnedId('')
      }, [pinnedId, items, setPinnedId])

      return h('div', { className: 'dsa-countdown' },
        h('div', { className: 'dsa-countdown-head' },
          h('span', null, t('countdown')),
          h('span', { className: 'dsa-pill' }, ended ? t('countdownEnded') : t('countdownMonth', { month: formatMonth(cursor), d: daysLeft })),
        ),
        h('div', { className: 'dsa-countdown-meta' }, t('countdownOpen', { n: monthOpen.length })),
        open.length > 0 ? h('select', {
          className: 'dsa-countdown-select',
          value: pinnedId || '',
          'aria-label': t('countdownPick'),
          onChange: (event) => setPinnedId(event.target.value),
        },
          h('option', { value: '' }, t('countdownNearest')),
          open.slice(0, 80).map((item) => h('option', { key: item.id, value: item.id }, `${item.title} · ${formatDay(itemDay(item), 'short')}`)),
        ) : null,
        h('div', { className: 'dsa-countdown-value' }, target ? formatCountdown(target, now, t) : t('countdownNone')),
      )
    }

    function DailyChecklist({ t, tasks, doneIds, date, onAdd, onToggle, onDelete }) {
      const [draft, setDraft] = useState('')
      const done = new Set(doneIds)
      const reached = tasks.filter((task) => done.has(task.id)).length

      const submit = (event) => {
        event.preventDefault()
        const title = draft.trim()
        if (!title) return
        onAdd(title)
        setDraft('')
      }

      return h('section', { className: 'dsa-daily' },
        h('div', { className: 'dsa-daily-head' },
          h('h3', null, t('daily')),
          h('span', { className: 'dsa-pill' }, t('dailyProgress', { done: reached, total: tasks.length })),
        ),
        h('div', { className: 'dsa-daily-date' }, relativeDay(date, t) || formatDay(date, 'short')),
        h('form', { className: 'dsa-daily-add', onSubmit: submit },
          h('input', {
            value: draft,
            onChange: (event) => setDraft(event.target.value),
            placeholder: t('dailyPlaceholder'),
            'aria-label': t('daily'),
            maxLength: 120,
          }),
          h('button', { type: 'submit', className: 'dsa-btn dsa-btn-sm dsa-btn-primary', disabled: !draft.trim() }, h(Icon, { name: 'plus', size: 13 }), t('dailyAdd')),
        ),
        tasks.length === 0
          ? h('p', { className: 'dsa-daily-empty' }, t('dailyEmpty'))
          : h('div', { className: 'dsa-daily-list' }, tasks.map((task) => h('div', {
              key: task.id,
              className: `dsa-daily-row${done.has(task.id) ? ' is-done' : ''}`,
            },
              h(Check, {
                checked: done.has(task.id),
                onToggle: () => onToggle(task),
                label: task.title,
              }),
              h('span', { className: 'dsa-daily-title' }, task.title),
              h('button', {
                type: 'button',
                className: 'dsa-btn dsa-btn-sm dsa-icon-btn dsa-daily-del',
                title: t('delete'),
                'aria-label': t('delete'),
                onClick: () => onDelete(task),
              }, h(Icon, { name: 'trash', size: 13 })),
            ))),
      )
    }

    function ItemDialog({ t, initial, mode, onClose, onSave, onDelete }) {
      const [kind, setKind] = useState(initial.kind || 'agenda')
      const [title, setTitle] = useState(initial.title || '')
      const [date, setDate] = useState((initial.start || '').slice(0, 10) || todayKey())
      const [time, setTime] = useState(initial.start && initial.start.length > 10 ? initial.start.slice(11, 16) : '09:00')
      const [endTime, setEndTime] = useState(initial.end && initial.end.length > 10 ? initial.end.slice(11, 16) : '')
      const [allDay, setAllDay] = useState(Boolean(initial.allDay))
      const [status, setStatus] = useState(initial.status || 'todo')
      const [priority, setPriority] = useState(initial.priority || 'normal')
      const [category, setCategory] = useState(initial.category || '')
      const [color, setColor] = useState(initial.color || '')
      const [notes, setNotes] = useState(initial.notes || '')
      const [remind, setRemind] = useState(initial.remindMinutes === null || initial.remindMinutes === undefined ? '' : String(initial.remindMinutes))
      const [code, setCode] = useState(initial.workOrder?.code || '')
      const [assignee, setAssignee] = useState(initial.workOrder?.assignee || '')
      const [project, setProject] = useState(initial.workOrder?.project || '')
      const [customer, setCustomer] = useState(initial.workOrder?.customer || '')
      const [progress, setProgress] = useState(initial.workOrder?.progress ?? 0)
      const [error, setError] = useState('')
      const [busy, setBusy] = useState(false)
      const [confirmDelete, setConfirmDelete] = useState(false)
      const titleRef = useRef(null)

      useEffect(() => {
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            onClose()
          }
        }
        document.addEventListener('keydown', onKey, true)
        if (titleRef.current) titleRef.current.focus()
        return () => document.removeEventListener('keydown', onKey, true)
      }, [onClose])

      const submit = async (event) => {
        event.preventDefault()
        if (!title.trim()) {
          setError(t('titleRequired'))
          return
        }
        if (kind === 'agenda' && !date) {
          setError(t('dateRequired'))
          return
        }
        const start = !date ? '' : allDay ? date : `${date}T${time || '09:00'}`
        const end = endTime && !allDay && date ? `${date}T${endTime}` : ''
        const patch = {
          kind,
          title: title.trim(),
          start,
          end,
          allDay,
          status,
          priority,
          category,
          color,
          notes,
          remindMinutes: remind === '' ? null : Number(remind),
        }
        if (kind === 'workorder') {
          patch.workOrder = {
            code,
            assignee,
            project,
            customer,
            progress: Number(progress) || 0,
          }
        }
        setBusy(true)
        try {
          await onSave(patch)
          onClose()
        } catch {
          setError(t('toastError'))
          setBusy(false)
        }
      }

      const remove = async () => {
        if (!confirmDelete) {
          setConfirmDelete(true)
          return
        }
        setBusy(true)
        try {
          await onDelete(initial.id)
          onClose()
        } catch {
          setError(t('toastError'))
          setBusy(false)
        }
      }

      return h('div', {
        className: 'dsa-mask',
        role: 'presentation',
        onMouseDown: (event) => {
          if (event.target === event.currentTarget) onClose()
        },
      }, h('div', {
        className: 'dsa-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': mode === 'create' ? (kind === 'workorder' ? t('newOrder') : t('newAgenda')) : t('edit'),
      },
        h('div', { className: 'dsa-dialog-head' },
          h('div', null,
            h('h2', null, mode === 'create' ? t('new') : t('edit')),
            h('p', null, kind === 'workorder' ? t('kindWorkorder') : t('kindAgenda')),
          ),
          h('button', { type: 'button', className: 'dsa-btn dsa-icon-btn', 'aria-label': t('close'), onClick: onClose }, h(Icon, { name: 'close', size: 15 })),
        ),
        h('form', { className: 'dsa-form', onSubmit: submit },
          h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldKind')),
              h('select', { value: kind, onChange: (event) => setKind(event.target.value), disabled: mode === 'edit' },
                h('option', { value: 'agenda' }, t('kindAgenda')),
                h('option', { value: 'workorder' }, t('kindWorkorder')),
              ),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldTitle')),
              h('input', { ref: titleRef, value: title, onChange: (event) => setTitle(event.target.value), maxLength: 200, required: true }),
            ),
          ),
          h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldDate')),
              h('input', { type: 'date', value: date, onChange: (event) => setDate(event.target.value) }),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldTime')),
              h('input', { type: 'time', value: time, onChange: (event) => setTime(event.target.value), disabled: allDay }),
            ),
          ),
          h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldEndTime')),
              h('input', { type: 'time', value: endTime, onChange: (event) => setEndTime(event.target.value), disabled: allDay }),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldRemind')),
              h('select', { value: remind, onChange: (event) => setRemind(event.target.value) },
                h('option', { value: '' }, t('remindNone')),
                h('option', { value: '10' }, t('remind10')),
                h('option', { value: '30' }, t('remind30')),
                h('option', { value: '60' }, t('remind60')),
                h('option', { value: '1440' }, t('remind1440')),
              ),
            ),
          ),
          h('div', { className: 'dsa-inline' },
            h('label', null,
              h('input', { type: 'checkbox', checked: allDay, onChange: (event) => setAllDay(event.target.checked) }),
              t('fieldAllDay'),
            ),
          ),
          h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldStatus')),
              h('select', { value: status, onChange: (event) => setStatus(event.target.value) },
                h('option', { value: 'todo' }, t('statusTodo')),
                h('option', { value: 'doing' }, t('statusDoing')),
                h('option', { value: 'done' }, t('statusDone')),
              ),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldPriority')),
              h('select', { value: priority, onChange: (event) => setPriority(event.target.value) },
                h('option', { value: 'low' }, t('priorityLow')),
                h('option', { value: 'normal' }, t('priorityNormal')),
                h('option', { value: 'high' }, t('priorityHigh')),
                h('option', { value: 'urgent' }, t('priorityUrgent')),
              ),
            ),
          ),
          h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldCategory')),
              h('input', { value: category, onChange: (event) => setCategory(event.target.value), maxLength: 60, placeholder: '会议 / 交付 / 巡检' }),
            ),
            kind === 'workorder' ? h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldCode')),
              h('input', { value: code, onChange: (event) => setCode(event.target.value), maxLength: 60, placeholder: 'WO-1024' }),
            ) : null,
          ),
          h('div', { className: 'dsa-form-field is-wide' },
            h('label', null, t('color')),
            h('div', { className: 'dsa-color-row' },
              h('button', {
                type: 'button',
                className: 'dsa-color-default',
                'aria-pressed': color === '',
                onClick: () => setColor(''),
              }, t('colorDefault')),
              COLOR_PRESETS.map((preset) => h('button', {
                key: preset,
                type: 'button',
                className: 'dsa-swatch',
                style: { background: preset },
                'aria-label': preset,
                'aria-pressed': color.toLowerCase() === preset,
                onClick: () => setColor(preset),
              })),
              h('input', {
                type: 'color',
                className: 'dsa-color-input',
                value: color || colorOf({ kind }),
                'aria-label': t('color'),
                onChange: (event) => setColor(event.target.value),
              }),
            ),
          ),
          kind === 'workorder' ? h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldAssignee')),
              h('input', { value: assignee, onChange: (event) => setAssignee(event.target.value), maxLength: 60 }),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldProject')),
              h('input', { value: project, onChange: (event) => setProject(event.target.value), maxLength: 120 }),
            ),
          ) : null,
          kind === 'workorder' ? h('div', { className: 'dsa-form-row' },
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldCustomer')),
              h('input', { value: customer, onChange: (event) => setCustomer(event.target.value), maxLength: 120 }),
            ),
            h('div', { className: 'dsa-form-field' },
              h('label', null, t('fieldProgress')),
              h('div', { className: 'dsa-range' },
                h('input', { type: 'range', min: 0, max: 100, step: 5, value: progress, onChange: (event) => setProgress(Number(event.target.value)) }),
                h('b', null, `${progress}%`),
              ),
            ),
          ) : null,
          h('div', { className: 'dsa-form-field is-wide' },
            h('label', null, t('fieldNotes')),
            h('textarea', { value: notes, onChange: (event) => setNotes(event.target.value), maxLength: 8000 }),
          ),
          error ? h('p', { className: 'dsa-error' }, error) : null,
          h('div', { className: 'dsa-dialog-actions' },
            mode === 'edit' ? h('button', { type: 'button', className: 'dsa-btn dsa-btn-danger', onClick: remove, disabled: busy },
              h(Icon, { name: 'trash', size: 14 }),
              confirmDelete ? t('confirm') : t('delete'),
            ) : null,
            h('div', { className: 'dsa-spacer' }),
            h('button', { type: 'button', className: 'dsa-btn dsa-btn-ghost', onClick: onClose, disabled: busy }, t('cancel')),
            h('button', { type: 'submit', className: 'dsa-btn dsa-btn-primary', disabled: busy }, busy ? t('saving') : t('save')),
          ),
        ),
      ))
    }

    function CalendarView({
      t, items, cursor, setCursor, selected, setSelected, onNew, onEdit, onDelete, onToggle,
      now, pinnedId, setPinnedId, daily, dailyDone, onDailyAdd, onDailyToggle, onDailyDelete,
    }) {
      const cells = useMemo(() => monthCells(cursor), [cursor])
      const month = cursor.getMonth()
      const calRef = useRef(null)
      const byDay = useMemo(() => {
        const map = new Map()
        for (const item of items) {
          const key = itemDay(item) || ''
          if (!key) continue
          if (!map.has(key)) map.set(key, [])
          map.get(key).push(item)
        }
        for (const list of map.values()) list.sort((left, right) => (left.start < right.start ? -1 : 1))
        return map
      }, [items])
      const dayItems = byDay.get(selected) || []
      const selectedLunar = lunarForDay(selected)
      const shift = (delta) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1))

      useEffect(() => {
        const node = calRef.current
        if (!node) return undefined
        let accumulated = 0
        let lastSwitch = 0
        const onWheel = (event) => {
          if (Math.abs(event.deltaY) < 1) return
          event.preventDefault()
          accumulated += event.deltaY
          const moment = Date.now()
          if (Math.abs(accumulated) < 24 || moment - lastSwitch < 350) return
          const delta = accumulated > 0 ? 1 : -1
          accumulated = 0
          lastSwitch = moment
          setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1))
        }
        node.addEventListener('wheel', onWheel, { passive: false })
        return () => node.removeEventListener('wheel', onWheel)
      }, [cursor, setCursor])

      return h('div', { className: 'dsa-cal-wrap' },
        h('div', null,
          h('div', { className: 'dsa-toolbar' },
            h('button', { type: 'button', className: 'dsa-btn dsa-icon-btn', 'aria-label': t('prevMonth'), onClick: () => shift(-1) }, h(Icon, { name: 'chevronLeft', size: 15 })),
            h('button', { type: 'button', className: 'dsa-btn dsa-icon-btn', 'aria-label': t('nextMonth'), onClick: () => shift(1) }, h(Icon, { name: 'chevronRight', size: 15 })),
            h('div', { className: 'dsa-month' }, formatMonth(cursor)),
            h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm', onClick: () => { const current = new Date(); setCursor(new Date(current.getFullYear(), current.getMonth(), 1)); setSelected(dayKey(current)) } }, t('today')),
            h('div', { className: 'dsa-spacer' }),
            h('button', { type: 'button', className: 'dsa-btn dsa-btn-primary dsa-btn-sm', onClick: () => onNew(selected) },
              h(Icon, { name: 'plus', size: 14 }),
              t('newAgenda'),
            ),
          ),
          h('div', { className: 'dsa-cal', ref: calRef },
            h('div', { className: 'dsa-cal-head' }, weekdayLabels(t).map((label, index) => h('span', { key: index }, label))),
            h('div', { className: 'dsa-cal-grid' }, cells.map((date) => {
              const key = dayKey(date)
              const list = byDay.get(key) || []
              const outside = date.getMonth() !== month
              const lunar = lunarForDay(key)
              return h('button', {
                key,
                type: 'button',
                className: `dsa-cell${outside ? ' is-out' : ''}${key === todayKey() ? ' is-today' : ''}${key === selected ? ' is-selected' : ''}`,
                onClick: () => setSelected(key),
                onDoubleClick: () => onNew(key),
                'aria-label': `${formatDay(key)}${lunar ? ` · ${lunar.label}` : ''} · ${list.length}`,
              },
                h('div', { className: 'dsa-cell-top' },
                  h('span', { className: 'dsa-cell-num' }, date.getDate()),
                  lunar ? h('span', { className: 'dsa-cell-lunar' }, lunar.cell) : null,
                ),
                list.slice(0, 3).map((item) => h('span', {
                  key: item.id,
                  className: `dsa-chip k-${item.kind}${item.status === 'done' ? ' is-done' : ''}`,
                  style: { '--dsa-item-color': colorOf(item) },
                  title: item.title,
                },
                  h('i', null),
                  h('span', null, `${itemTime(item) ? `${itemTime(item)} ` : ''}${item.title}`),
                )),
                list.length > 3 ? h('span', { className: 'dsa-chip-more' }, `+${list.length - 3}`) : null,
              )
            })),
          ),
        ),
        h('div', { className: 'dsa-side' },
          h('div', { className: 'dsa-day' },
            h('div', { className: 'dsa-day-head' },
              h('div', null,
                h('h3', null, formatDay(selected)),
                h('p', null,
                  h('span', null, relativeDay(selected, t) || t('total', { n: dayItems.length })),
                  selectedLunar ? h('span', { className: 'dsa-day-lunar' }, `${t('lunar')} ${selectedLunar.label}`) : null,
                ),
              ),
              h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm', onClick: () => onNew(selected) }, h(Icon, { name: 'plus', size: 13 }), t('addOnDay')),
            ),
            h(Countdown, { t, items, cursor, now, pinnedId, setPinnedId }),
            dayItems.length === 0
              ? h('div', { className: 'dsa-empty' }, h('p', null, t('emptyDay')))
              : h('div', { className: 'dsa-day-list' }, dayItems.map((item) => h(Row, {
                  key: item.id,
                  t,
                  item,
                  onToggle,
                  onEdit,
                  onDelete,
                  showDay: false,
                }))),
          ),
          h(DailyChecklist, {
            t,
            tasks: daily,
            doneIds: Array.isArray(dailyDone?.[selected]) ? dailyDone[selected] : [],
            date: selected,
            onAdd: onDailyAdd,
            onToggle: onDailyToggle,
            onDelete: onDailyDelete,
          }),
        ),
      )
    }

    function ListView({ t, items, onNew, onEdit, onDelete, onToggle, query, setQuery, kindFilter, setKindFilter, statusFilter, setStatusFilter }) {
      const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase()
        return sortItems(items.filter((item) => {
          if (kindFilter !== 'all' && item.kind !== kindFilter) return false
          if (statusFilter !== 'all' && item.status !== statusFilter) return false
          if (!needle) return true
          const haystack = [
            item.title, item.notes, item.category,
            item.workOrder?.code, item.workOrder?.assignee,
            item.workOrder?.project, item.workOrder?.customer,
          ].filter(Boolean).join(' ').toLowerCase()
          return haystack.includes(needle)
        }))
      }, [items, query, kindFilter, statusFilter])

      const groups = useMemo(() => {
        const map = new Map()
        for (const item of filtered) {
          const key = itemDay(item) || ''
          if (!map.has(key)) map.set(key, [])
          map.get(key).push(item)
        }
        return [...map.entries()].sort((left, right) => (left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0))
      }, [filtered])

      return h('div', null,
        h('div', { className: 'dsa-toolbar' },
          h('div', { className: 'dsa-search' },
            h(Icon, { name: 'search', size: 14 }),
            h('input', { value: query, onChange: (event) => setQuery(event.target.value), placeholder: t('search'), 'aria-label': t('search') }),
          ),
          h('select', { value: kindFilter, onChange: (event) => setKindFilter(event.target.value), 'aria-label': t('fieldKind') },
            h('option', { value: 'all' }, t('filterAll')),
            h('option', { value: 'agenda' }, t('kindAgenda')),
            h('option', { value: 'workorder' }, t('kindWorkorder')),
          ),
          h('select', { value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), 'aria-label': t('fieldStatus') },
            h('option', { value: 'all' }, t('filterAll')),
            h('option', { value: 'todo' }, t('statusTodo')),
            h('option', { value: 'doing' }, t('statusDoing')),
            h('option', { value: 'done' }, t('statusDone')),
          ),
          h('div', { className: 'dsa-spacer' }),
          h('span', { className: 'dsa-pill' }, t('total', { n: filtered.length })),
          h('button', { type: 'button', className: 'dsa-btn dsa-btn-primary dsa-btn-sm', onClick: () => onNew() }, h(Icon, { name: 'plus', size: 14 }), t('newAgenda')),
        ),
        filtered.length === 0
          ? h('div', { className: 'dsa-empty' },
              h('p', null, items.length === 0 ? t('emptyList') : t('emptyFilter')),
              items.length === 0 ? h('button', { type: 'button', className: 'dsa-btn', onClick: () => onNew() }, t('newAgenda')) : null,
            )
          : h('div', { className: 'dsa-list' }, groups.map(([key, list]) => h('section', { className: 'dsa-group', key: key || 'none' },
              h('div', { className: 'dsa-group-head' },
                h('h3', null, key ? formatDay(key) : t('unscheduled')),
                h('span', null, key ? lunarForDay(key)?.label || '' : ''),
                h('span', null, relativeDay(key, t)),
                h('div', { className: 'dsa-spacer' }),
                h('span', null, `${list.length}`),
              ),
              h('div', { className: 'dsa-group-body' }, list.map((item) => h(Row, {
                key: item.id,
                t,
                item,
                onToggle,
                onEdit,
                onDelete,
                showDay: false,
              }))),
            ))),
      )
    }

    function OrdersView({ t, items, onNew, onEdit, onDelete, onToggle, onProgress, query, setQuery }) {
      const [statusFilter, setStatusFilter] = useState('all')
      const orders = useMemo(() => {
        const needle = query.trim().toLowerCase()
        return sortItems(items.filter((item) => {
          if (item.kind !== 'workorder') return false
          if (statusFilter !== 'all' && item.status !== statusFilter) return false
          if (!needle) return true
          const haystack = [item.title, item.notes, item.workOrder?.code, item.workOrder?.project, item.workOrder?.customer, item.workOrder?.assignee]
            .filter(Boolean).join(' ').toLowerCase()
          return haystack.includes(needle)
        }))
      }, [items, query, statusFilter])

      return h('div', null,
        h('div', { className: 'dsa-toolbar' },
          h('div', { className: 'dsa-search' },
            h(Icon, { name: 'search', size: 14 }),
            h('input', { value: query, onChange: (event) => setQuery(event.target.value), placeholder: t('search'), 'aria-label': t('search') }),
          ),
          h('div', { className: 'dsa-seg' },
            ['all', 'todo', 'doing', 'done'].map((status) => h('button', {
              key: status,
              type: 'button',
              'aria-pressed': statusFilter === status,
              onClick: () => setStatusFilter(status),
            }, status === 'all' ? t('filterAll') : status === 'todo' ? t('statusTodo') : status === 'doing' ? t('statusDoing') : t('statusDone'))),
          ),
          h('div', { className: 'dsa-spacer' }),
          h('span', { className: 'dsa-pill' }, t('total', { n: orders.length })),
          h('button', { type: 'button', className: 'dsa-btn dsa-btn-primary dsa-btn-sm', onClick: () => onNew('workorder') }, h(Icon, { name: 'plus', size: 14 }), t('newOrder')),
        ),
        orders.length === 0
          ? h('div', { className: 'dsa-empty' },
              h('p', null, items.some((item) => item.kind === 'workorder') ? t('emptyFilter') : t('emptyOrders')),
              h('button', { type: 'button', className: 'dsa-btn', onClick: () => onNew('workorder') }, t('newOrder')),
            )
          : h('div', { className: 'dsa-orders' }, orders.map((item) => h('article', {
              className: 'dsa-card',
              key: item.id,
              style: { '--dsa-item-color': colorOf(item) },
            },
              h('div', { className: 'dsa-card-top' },
                h('span', { className: 'dsa-code' }, item.workOrder?.code || item.id),
                h('div', { className: 'dsa-spacer' }),
                h(StatusPill, { t, status: item.status }),
              ),
              h('h3', null, item.title),
              h('div', { className: 'dsa-card-meta' },
                item.workOrder?.project ? h('span', null, t('fieldProject'), ' · ', h('b', null, item.workOrder.project)) : null,
                item.workOrder?.customer ? h('span', null, t('fieldCustomer'), ' · ', h('b', null, item.workOrder.customer)) : null,
                item.workOrder?.assignee ? h('span', null, t('fieldAssignee'), ' · ', h('b', null, item.workOrder.assignee)) : null,
                item.start ? h('span', null, t('due'), ' · ', h('b', null, formatDay(itemDay(item), 'short'))) : null,
              ),
              h('div', { className: 'dsa-progress' },
                h('div', { className: 'dsa-progress-top' },
                  h('span', null, t('fieldProgress')),
                  h('span', null, `${item.workOrder?.progress ?? 0}%`),
                ),
                h('div', { className: 'dsa-bar' }, h('i', { style: { width: `${item.workOrder?.progress ?? 0}%` } })),
              ),
              h('div', { className: 'dsa-card-actions' },
                h(Check, {
                  checked: item.status === 'done',
                  onToggle: () => onToggle(item),
                  label: item.title,
                }),
                h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm', onClick: () => onProgress(item, Math.max(0, (item.workOrder?.progress ?? 0) - 10)) }, '-10%'),
                h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm', onClick: () => onProgress(item, Math.min(100, (item.workOrder?.progress ?? 0) + 10)) }, '+10%'),
                h('div', { className: 'dsa-spacer' }),
                h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm dsa-icon-btn', title: t('edit'), 'aria-label': t('edit'), onClick: () => onEdit(item) }, h(Icon, { name: 'edit', size: 14 })),
                h('button', { type: 'button', className: 'dsa-btn dsa-btn-sm dsa-icon-btn', title: t('delete'), 'aria-label': t('delete'), onClick: () => onDelete(item) }, h(Icon, { name: 'trash', size: 14 })),
              ),
            ))),
      )
    }

    function SyncView({ t, mode, icsUrl, dataFile, items, onImportIcs, onImportUrl, onExport, onClear, notify }) {
      const [url, setUrl] = useState('')
      const [busy, setBusy] = useState(false)
      const [copied, setCopied] = useState(false)
      const [confirmClear, setConfirmClear] = useState(false)
      const fileRef = useRef(null)

      const copy = async () => {
        const done = await copyText(icsUrl)
        setCopied(done)
        if (done) {
          notify(t('copied'))
          setTimeout(() => setCopied(false), 2000)
        }
      }

      const pickFile = async (event) => {
        const file = event.target.files?.[0]
        if (!file) return
        setBusy(true)
        try {
          const text = await file.text()
          const count = await onImportIcs(text)
          notify(count > 0 ? t('toastImported', { n: count }) : t('toastImportEmpty'))
        } catch {
          notify(t('toastError'))
        } finally {
          setBusy(false)
          if (fileRef.current) fileRef.current.value = ''
        }
      }

      const importUrl = async () => {
        if (!url.trim()) return
        setBusy(true)
        try {
          const count = await onImportUrl(url.trim())
          notify(count > 0 ? t('toastImported', { n: count }) : t('toastImportEmpty'))
          setUrl('')
        } catch {
          notify(t('toastError'))
        } finally {
          setBusy(false)
        }
      }

      return h('div', { className: 'dsa-sync' },
        h('section', { className: 'dsa-panel' },
          h('h2', null, t('syncTitle')),
          h('p', null, t('syncIntro')),
          h('div', { className: 'dsa-url' },
            h('input', { value: icsUrl, readOnly: true, onFocus: (event) => event.target.select(), 'aria-label': t('syncTitle') }),
            h('button', { type: 'button', className: 'dsa-btn', onClick: copy }, h(Icon, { name: 'link', size: 14 }), copied ? t('copied') : t('copy')),
            h('button', { type: 'button', className: 'dsa-btn', onClick: () => window.open(icsUrl, '_blank', 'noopener') }, h(Icon, { name: 'download', size: 14 }), t('open')),
          ),
          h('ul', { className: 'dsa-hints' },
            h('li', null, t('googleHint')),
            h('li', null, t('outlookHint')),
            h('li', null, t('appleHint')),
          ),
          h('p', { className: 'dsa-note' }, mode === 'server' ? t('serverMode') : t('localMode')),
          dataFile ? h('p', { className: 'dsa-note' }, `${t('dataFile')} · ${dataFile}`) : null,
        ),
        h('section', { className: 'dsa-panel' },
          h('h2', null, t('importIcs')),
          h('div', { className: 'dsa-field-grid' },
            h('div', { className: 'dsa-field' },
              h('label', null, t('importIcs')),
              h('input', { ref: fileRef, type: 'file', accept: '.ics,text/calendar', onChange: pickFile, disabled: busy }),
            ),
            h('div', { className: 'dsa-field' },
              h('label', null, t('importUrl')),
              h('div', { className: 'dsa-url' },
                h('input', { value: url, onChange: (event) => setUrl(event.target.value), placeholder: t('importPlaceholder') }),
                h('button', { type: 'button', className: 'dsa-btn', onClick: importUrl, disabled: busy || !url.trim() }, t('importBtn')),
              ),
            ),
          ),
          h('div', { className: 'dsa-url' },
            h('button', { type: 'button', className: 'dsa-btn', onClick: () => onExport(items) }, h(Icon, { name: 'download', size: 14 }), t('exportIcs')),
            h('div', { className: 'dsa-spacer' }),
            h('span', { className: 'dsa-pill' }, t('total', { n: items.length })),
          ),
        ),
        h('section', { className: 'dsa-panel' },
          h('h2', null, t('danger')),
          h('div', { className: 'dsa-danger' },
            h('p', null, t('clearConfirm')),
            h('button', {
              type: 'button',
              className: 'dsa-btn dsa-btn-danger',
              disabled: busy,
              onClick: async () => {
                if (!confirmClear) {
                  setConfirmClear(true)
                  return
                }
                setBusy(true)
                try {
                  await onClear()
                  notify(t('toastCleared'))
                  setConfirmClear(false)
                } catch {
                  notify(t('toastError'))
                } finally {
                  setBusy(false)
                }
              },
            }, h(Icon, { name: 'trash', size: 14 }), confirmClear ? t('confirm') : t('danger')),
          ),
        ),
      )
    }

    function AgendaPage({ t }) {
      const [state, setState] = useState(() => readLocal())
      const [mode, setMode] = useState('loading')
      const [icsUrl, setIcsUrl] = useState('')
      const [dataFile, setDataFile] = useState('')
      const [view, setView] = useState(() => localStorage.getItem(LS_VIEW) || 'calendar')
      const [cursor, setCursor] = useState(() => {
        const now = new Date()
        return new Date(now.getFullYear(), now.getMonth(), 1)
      })
      const [selected, setSelected] = useState(() => todayKey())
      const [query, setQuery] = useState('')
      const [kindFilter, setKindFilter] = useState('all')
      const [statusFilter, setStatusFilter] = useState('all')
      const [dialog, setDialog] = useState(null)
      const [toast, setToast] = useState('')
      const [pendingDelete, setPendingDelete] = useState(null)
      const [now, setNow] = useState(() => new Date())
      const [pinnedId, setPinnedId] = useState('')
      const toastTimer = useRef(null)
      const modeRef = useRef('loading')
      modeRef.current = mode

      useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 30000)
        return () => clearInterval(timer)
      }, [])

      const notify = useCallback((message) => {
        setToast(message)
        if (toastTimer.current) clearTimeout(toastTimer.current)
        toastTimer.current = setTimeout(() => setToast(''), 2600)
      }, [])

      useEffect(() => () => {
        if (toastTimer.current) clearTimeout(toastTimer.current)
      }, [])

      const absorb = useCallback((nextState, extra = {}) => {
        if (!nextState || !Array.isArray(nextState.items)) return
        const normalized = {
          ...nextState,
          daily: Array.isArray(nextState.daily) ? nextState.daily : [],
          dailyDone: nextState.dailyDone && typeof nextState.dailyDone === 'object' ? nextState.dailyDone : {},
        }
        setState(normalized)
        writeLocal(normalized)
        if (extra.icsUrl) setIcsUrl(extra.icsUrl)
        if (extra.dataFile) setDataFile(extra.dataFile)
      }, [])

      useEffect(() => {
        let alive = true
        fetchState().then((payload) => {
          if (!alive) return
          absorb(payload.state, payload)
          setMode('server')
          modeRef.current = 'server'
        }).catch(() => {
          if (!alive) return
          setMode('local')
          modeRef.current = 'local'
          setIcsUrl(`${location.origin}/dsh-agenda/calendar.ics`)
        })
        return () => { alive = false }
      }, [absorb])

      useEffect(() => {
        if (mode !== 'server') return undefined
        let alive = true
        const timer = setInterval(async () => {
          if (document.visibilityState !== 'visible') return
          if (dialog) return
          try {
            const payload = await fetchState()
            if (!alive) return
            absorb(payload.state, payload)
          } catch {
            /* keep the last snapshot */
          }
        }, 20000)
        return () => {
          alive = false
          clearInterval(timer)
        }
      }, [mode, absorb, dialog])

      useEffect(() => {
        localStorage.setItem(LS_VIEW, view)
      }, [view])

      const runOp = useCallback(async (op) => {
        if (modeRef.current === 'server') {
          try {
            const payload = await postOp(op)
            absorb(payload.state, payload)
            return payload
          } catch (error) {
            if (error && /^(not-found|title-required|invalid)/.test(String(error.message))) throw error
            setMode('local')
            modeRef.current = 'local'
            notify(t('toastLocal'))
          }
        }
        setState((previous) => {
          const next = applyLocal(previous, op)
          writeLocal(next)
          return next
        })
        return { ok: true }
      }, [absorb, notify, t])

      const saveItem = useCallback(async (patch) => {
        if (dialog && dialog.mode === 'edit') {
          await runOp({ op: 'update', id: dialog.item.id, patch })
        } else {
          await runOp({ op: 'add', item: patch })
        }
        notify(t('toastSaved'))
        setDialog(null)
      }, [dialog, notify, runOp, t])

      const deleteItem = useCallback(async (id) => {
        await runOp({ op: 'delete', id })
        notify(t('toastDeleted'))
        setDialog(null)
      }, [notify, runOp, t])

      const toggleItem = useCallback((item) => {
        const status = item.status === 'done' ? 'todo' : 'done'
        runOp({ op: 'status', id: item.id, status }).catch(() => notify(t('toastError')))
      }, [notify, runOp, t])

      const progressTimer = useRef(null)
      const setProgress = useCallback((item, value) => {
        if (progressTimer.current) clearTimeout(progressTimer.current)
        progressTimer.current = setTimeout(() => {
          runOp({ op: 'update', id: item.id, patch: { workOrder: { ...item.workOrder, progress: value } } })
            .catch(() => notify(t('toastError')))
        }, 220)
      }, [notify, runOp, t])

      const addDaily = useCallback((title) => {
        runOp({ op: 'dailyAdd', title }).catch(() => notify(t('toastError')))
      }, [notify, runOp, t])

      const toggleDaily = useCallback((task) => {
        runOp({ op: 'dailyToggle', id: task.id, date: selected }).catch(() => notify(t('toastError')))
      }, [notify, runOp, selected, t])

      const deleteDaily = useCallback((task) => {
        runOp({ op: 'dailyDelete', id: task.id }).catch(() => notify(t('toastError')))
      }, [notify, runOp, t])

      const importIcs = useCallback(async (text) => {
        if (modeRef.current === 'server') {
          try {
            const payload = await postImport({ ics: text })
            absorb(payload.state, payload)
            return payload.result.added
          } catch {
            /* fall through to local parsing */
          }
        }
        const drafts = parseIcsClient(text)
        if (drafts.length === 0) return 0
        await runOp({ op: 'import', items: drafts })
        return drafts.length
      }, [absorb, runOp])

      const importUrl = useCallback(async (url) => {
        const response = await fetch(url, { cache: 'no-store' })
        if (!response.ok) throw new Error(`http ${response.status}`)
        return importIcs(await response.text())
      }, [importIcs])

      const clearAll = useCallback(async () => {
        await runOp({ op: 'clear' })
      }, [runOp])

      const newItem = useCallback((kindOrDay) => {
        if (kindOrDay === 'workorder') {
          setDialog({ mode: 'create', kind: 'workorder', item: { kind: 'workorder', start: selected, allDay: true } })
          return
        }
        const day = typeof kindOrDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(kindOrDay) ? kindOrDay : selected
        setDialog({ mode: 'create', kind: 'agenda', item: { kind: 'agenda', start: day, allDay: false } })
      }, [selected])

      const stats = useMemo(() => {
        const today = todayKey()
        const open = state.items.filter((item) => item.status !== 'done')
        return {
          today: state.items.filter((item) => itemDay(item) === today).length,
          todo: state.items.filter((item) => item.status === 'todo').length,
          doing: state.items.filter((item) => item.status === 'doing').length,
          overdue: open.filter((item) => itemDay(item) && itemDay(item) < today).length,
        }
      }, [state.items])

      const tabs = [
        ['calendar', t('tabCalendar')],
        ['list', t('tabList')],
        ['orders', t('tabOrders')],
        ['sync', t('tabSync')],
      ]

      const modePill = mode === 'loading'
        ? h('span', { className: 'dsa-pill' }, h('i', null), t('loading'))
        : mode === 'server'
          ? h('span', { className: 'dsa-pill is-ok', title: t('serverMode') }, h('i', null), 'Host')
          : h('span', { className: 'dsa-pill is-warn', title: t('localMode') }, h('i', null), 'Local')

      return h('div', { className: 'dsa-root' },
        h('style', null, CSS),
        h('header', { className: 'dsa-head' },
          h('span', { className: 'dsa-head-glyph' }, h(AgendaGlyph, { size: 22 })),
          h('div', { className: 'dsa-head-text' },
            h('h1', null, t('title')),
            h('p', null, t('subtitle'), modePill),
          ),
          h('div', { className: 'dsa-head-actions' },
            h('button', { type: 'button', className: 'dsa-btn dsa-btn-primary', onClick: () => newItem('agenda') }, h(Icon, { name: 'plus', size: 15 }), t('newAgenda')),
            h('button', { type: 'button', className: 'dsa-btn', onClick: () => newItem('workorder') }, h(Icon, { name: 'plus', size: 15 }), t('newOrder')),
          ),
        ),
        h('div', { className: 'dsa-stats' },
          h('div', { className: 'dsa-stat' }, h('b', null, stats.today), h('span', null, t('statToday'))),
          h('div', { className: 'dsa-stat' }, h('b', null, stats.todo), h('span', null, t('statTodo'))),
          h('div', { className: 'dsa-stat is-warn' }, h('b', null, stats.doing), h('span', null, t('statDoing'))),
          h('div', { className: `dsa-stat${stats.overdue > 0 ? ' is-bad' : ''}` }, h('b', null, stats.overdue), h('span', null, t('statOverdue'))),
        ),
        h('div', { className: 'dsa-tabs', role: 'tablist' }, tabs.map(([key, label]) => h('button', {
          key,
          type: 'button',
          role: 'tab',
          'aria-selected': view === key,
          onClick: () => setView(key),
        }, label))),
        h('div', { className: 'dsa-body' },
          view === 'calendar' ? h(CalendarView, {
            t,
            items: state.items,
            cursor,
            setCursor,
            selected,
            setSelected,
            onNew: newItem,
            onEdit: (item) => setDialog({ mode: 'edit', kind: item.kind, item }),
            onDelete: (item) => setPendingDelete(item),
            onToggle: toggleItem,
            now,
            pinnedId,
            setPinnedId,
            daily: state.daily || [],
            dailyDone: state.dailyDone || {},
            onDailyAdd: addDaily,
            onDailyToggle: toggleDaily,
            onDailyDelete: deleteDaily,
          }) : null,
          view === 'list' ? h(ListView, {
            t,
            items: state.items,
            onNew: newItem,
            onEdit: (item) => setDialog({ mode: 'edit', kind: item.kind, item }),
            onDelete: (item) => setPendingDelete(item),
            onToggle: toggleItem,
            query,
            setQuery,
            kindFilter,
            setKindFilter,
            statusFilter,
            setStatusFilter,
          }) : null,
          view === 'orders' ? h(OrdersView, {
            t,
            items: state.items,
            onNew: newItem,
            onEdit: (item) => setDialog({ mode: 'edit', kind: item.kind, item }),
            onDelete: (item) => setPendingDelete(item),
            onToggle: toggleItem,
            onProgress: setProgress,
            query,
            setQuery,
          }) : null,
          view === 'sync' ? h(SyncView, {
            t,
            mode,
            icsUrl: icsUrl || `${location.origin}/dsh-agenda/calendar.ics`,
            dataFile,
            items: state.items,
            onImportIcs: importIcs,
            onImportUrl: importUrl,
            onExport: (items) => {
              if (mode === 'server' && icsUrl) window.open(icsUrl, '_blank', 'noopener')
              else downloadIcs(items)
            },
            onClear: clearAll,
            notify,
          }) : null,
        ),
        dialog ? h(ItemDialog, {
          t,
          mode: dialog.mode,
          initial: dialog.item,
          onClose: () => setDialog(null),
          onSave: saveItem,
          onDelete: deleteItem,
        }) : null,
        pendingDelete ? h('div', {
          className: 'dsa-mask',
          role: 'presentation',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) setPendingDelete(null)
          },
        }, h('div', { className: 'dsa-dialog', role: 'dialog', 'aria-modal': 'true' },
          h('div', { className: 'dsa-dialog-head' },
            h('div', null, h('h2', null, t('delete')), h('p', null, pendingDelete.title)),
            h('button', { type: 'button', className: 'dsa-btn dsa-icon-btn', 'aria-label': t('close'), onClick: () => setPendingDelete(null) }, h(Icon, { name: 'close', size: 15 })),
          ),
          h('p', { className: 'dsa-note' }, t('deleteConfirm')),
          h('div', { className: 'dsa-dialog-actions' },
            h('div', { className: 'dsa-spacer' }),
            h('button', { type: 'button', className: 'dsa-btn', onClick: () => setPendingDelete(null) }, t('cancel')),
            h('button', {
              type: 'button',
              className: 'dsa-btn dsa-btn-danger',
              onClick: async () => {
                const item = pendingDelete
                setPendingDelete(null)
                try {
                  await runOp({ op: 'delete', id: item.id })
                  notify(t('toastDeleted'))
                } catch {
                  notify(t('toastError'))
                }
              },
            }, t('delete')),
          ),
        )) : null,
        toast ? h('div', { className: 'dsa-toast', role: 'status' }, toast) : null,
      )
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, DICT), 'dsh-agenda: locale')
      const t = ctx.locale.bind(NS)
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: -5,
        locale: NS,
        label: () => t('panel'),
        inject: () => ({ t }),
      }, AgendaGlyph))
      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({ t }),
      }, AgendaPage))
    }

    exports.name = 'dsh-agenda'
    exports.inject = ['slots', 'locale']
    exports.apply = apply
    return module.exports
  },
})
