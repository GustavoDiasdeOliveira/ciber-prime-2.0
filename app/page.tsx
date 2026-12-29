import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { Services } from '@/components/services'
import { Projects } from '@/components/projects'
import { Process } from '@/components/process'
import { TechStack } from '@/components/tech-stack'
import { Founder } from '@/components/founder'
import { Contact } from '@/components/contact'
import { SiteFooter } from '@/components/site-footer'
import { ChatWidget } from '@/components/chat-widget'

export default function Page() {
  return (
    <div className="relative min-h-screen bg-background">
      <SiteHeader />
      <main>
        <Hero />
        <Services />
        <Projects />
        <Process />
        <TechStack />
        <Founder />
        <Contact />
      </main>
      <SiteFooter />
      <ChatWidget />
    </div>
  )
}
