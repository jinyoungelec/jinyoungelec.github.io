// Public Formspree form ID shared by the Korean and English quote pages.
// Set this to the ID after the form owner enables the verified Nate recipient.
const quoteFormspreeId = 'mkjbgnqk'

const quoteCopy = {
  ko: {
    subject: '진영전자 견적 문의',
    qualitySubject: '진영전자 품질 및 인증 자료 문의',
    prospectiveSubject: '진영전자 신규 하네스 프로젝트 문의',
    unconfigured: '수신 메일함이 연결되면 웹에서 바로 보낼 수 있습니다. 지금은 입력한 내용으로 이메일 초안을 열 수 있습니다.',
    sending: '요청을 보내고 있습니다.',
    sent: '견적 요청을 접수했습니다. 입력하신 이메일로 회신드리겠습니다.',
    failed: '접수를 확인하지 못했습니다. 다시 시도하거나 이메일 초안을 열어 보내 주세요.',
    draft: '이메일 앱에서 내용을 확인한 뒤 보내 주세요.',
    labels: ['회사명', '담당자 이름', '업무 이메일', '제품 또는 적용 분야', '예상 수량', '희망 납기', '문의 내용'],
  },
  en: {
    subject: 'Jinyoung Electric quote request',
    qualitySubject: 'Jinyoung Electric quality and certification inquiry',
    prospectiveSubject: 'Jinyoung Electric prospective harness inquiry',
    unconfigured: 'Online submission will be available when the receiving mailbox is connected. For now, open an email draft with your details.',
    sending: 'Sending your inquiry.',
    sent: 'Your quote request was submitted. We’ll reply to the email address you provided.',
    failed: 'We couldn’t confirm submission. Try again or send the details using an email draft.',
    draft: 'Review and send the draft from your email app.',
    labels: ['Company', 'Contact name', 'Work email', 'Product or application', 'Estimated quantity', 'Target delivery', 'Project details'],
  },
}

const quoteForm = document.querySelector('#quote-form')

if (quoteForm) {
  const locale = document.documentElement.lang === 'ko' ? 'ko' : 'en'
  const copy = quoteCopy[locale]
  const params = new URLSearchParams(window.location.search)
  const topic = params.get('topic')
  const endpoint = /^[a-z0-9]+$/i.test(quoteFormspreeId)
    ? `https://formspree.io/f/${quoteFormspreeId}`
    : ''
  const status = document.querySelector('#quote-status')
  const mode = document.querySelector('#quote-mode')
  const send = quoteForm.querySelector('.quote-send')
  const actions = quoteForm.querySelector('.quote-actions')
  const draft = document.querySelector('#quote-draft')
  const product = document.querySelector('#quote-product')
  const otherLocale = document.querySelector('[data-quote-locale]')
  const fieldNames = ['company', 'name', 'email', 'product', 'quantity', 'target_delivery', 'message']

  function updateLocaleLink() {
    const link = new URL(otherLocale.href)
    if (product.value) {
      link.searchParams.set('product', product.value)
    } else {
      link.searchParams.delete('product')
    }
    if (topic === 'quality' || topic === 'prospective') link.searchParams.set('topic', topic)
    otherLocale.href = link.href
  }

  function inquirySubject() {
    if (topic === 'quality') return copy.qualitySubject
    const selectedTopic = product.selectedOptions[0]?.parentElement.dataset.topic
    return topic === 'prospective' || selectedTopic === 'prospective' ? copy.prospectiveSubject : copy.subject
  }

  function setStatus(text, state) {
    status.hidden = false
    status.textContent = text
    status.dataset.state = state
    if (state !== 'sending') {
      status.focus()
    }
  }

  function formFields() {
    return fieldNames.map((name) => {
      if (name === 'product') {
        return product.value ? product.selectedOptions[0].text : ''
      }
      return quoteForm.elements.namedItem(name).value.trim()
    })
  }

  const requestedProduct = params.get('product')
  if (requestedProduct && [...product.options].some((option) => option.value === requestedProduct)) {
    product.value = requestedProduct
  }
  updateLocaleLink()
  product.addEventListener('change', updateLocaleLink)

  if (endpoint) {
    document.querySelector('#quote-processor').hidden = false
  } else {
    send.hidden = true
    actions.dataset.mode = 'draft'
    mode.textContent = copy.unconfigured
    mode.hidden = false
  }
  quoteForm.hidden = false

  draft.addEventListener('click', (event) => {
    if (!quoteForm.reportValidity()) {
      event.preventDefault()
      return
    }
    const body = formFields()
      .map((value, index) => value && `${copy.labels[index]}: ${value}`)
      .filter(Boolean)
      .join('\r\n')
    draft.href = `mailto:jye4321@nate.com?subject=${encodeURIComponent(inquirySubject())}&body=${encodeURIComponent(body)}`
    setStatus(copy.draft, 'draft')
  })

  quoteForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (send.disabled) return
    if (!endpoint) {
      draft.click()
      return
    }

    const data = new FormData(quoteForm)
    const fields = formFields()
    fieldNames.forEach((name, index) => data.set(name, fields[index]))
    data.set('_subject', inquirySubject())
    data.set('language', locale)

    send.disabled = true
    quoteForm.setAttribute('aria-busy', 'true')
    setStatus(copy.sending, 'sending')
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: controller.signal,
      })
      const result = await response.json()
      if (!response.ok || result.ok !== true) {
        setStatus(copy.failed, 'error')
        return
      }
      quoteForm.reset()
      updateLocaleLink()
      draft.href = 'mailto:jye4321@nate.com'
      setStatus(copy.sent, 'success')
    } catch {
      setStatus(copy.failed, 'error')
    } finally {
      clearTimeout(timeout)
      quoteForm.removeAttribute('aria-busy')
      send.disabled = false
    }
  })
}
