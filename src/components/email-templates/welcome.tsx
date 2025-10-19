/**
 * Welcome email template (React component rendered to HTML/Text)
 */
type Props = { userName: string }

export function WelcomeEmail({ userName }: Props) {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', lineHeight: 1.6, color: '#111' }}>
      <h1 style={{ fontSize: '20px', margin: '0 0 12px' }}>欢迎，{userName}</h1>
      <p style={{ margin: '0 0 8px' }}>很高兴见到你！这是一封欢迎邮件。</p>
      <p style={{ margin: 0 }}>祝你使用愉快～</p>
    </div>
  )
}

