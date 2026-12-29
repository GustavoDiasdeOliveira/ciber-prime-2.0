'use client'

import { useEffect, useState } from 'react'

type TypewriterProps = {
  words: string[]
  className?: string
}

export function Typewriter({ words, className = '' }: TypewriterProps) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = words[index % words.length]

    let timeout: ReturnType<typeof setTimeout>

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), 1800)
    } else if (deleting && text === '') {
      setDeleting(false)
      setIndex((i) => (i + 1) % words.length)
    } else {
      timeout = setTimeout(
        () => {
          setText((prev) =>
            deleting ? current.slice(0, prev.length - 1) : current.slice(0, prev.length + 1),
          )
        },
        deleting ? 45 : 85,
      )
    }

    return () => clearTimeout(timeout)
  }, [text, deleting, index, words])

  return (
    <span className={`caret ${className}`} aria-live="polite">
      {text}
    </span>
  )
}
