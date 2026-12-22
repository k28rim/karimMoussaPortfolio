import { Linkedin, Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { profile } from "@/data/profile";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export const ContactSection = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    try {
      setIsSubmitting(true);
      const res = await fetch("https://formspree.io/f/xldppjre", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (!res.ok) throw new Error("send failed");

      toast({ title: "Message sent!", description: "Thanks—I'll get back to you soon." });
      setSent(true);
      form.reset();
      // auto-hide banner after 8s
      setTimeout(() => setSent(false), 8000);
    } catch (err) {
      toast({
        title: "Could not send message",
        description: "Please try again or email me directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <SectionHeading
          kicker="Join the Party"
          title="Get In Touch"
          subtitle="Feel free to reach out. I'm always open to discussing new opportunities."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* LEFT COLUMN */}
          <Reveal className="pixel-panel p-6 md:p-8">
            <h3 className="text-2xl font-semibold mb-6">Contact Information</h3>

            <div className="space-y-6">
              {/* Email */}
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center bg-primary/15 border-2 border-primary/40 shrink-0">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Email</h4>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center bg-primary/15 border-2 border-primary/40 shrink-0">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Phone</h4>
                  <a
                    href={profile.phone.href}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {profile.phone.display}
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-4">
                <div className="grid h-12 w-12 place-items-center bg-primary/15 border-2 border-primary/40 shrink-0">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Location</h4>
                  <span className="text-muted-foreground">{profile.location}</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <h4 className="font-medium mb-4">Connect With Me</h4>
              <div className="flex space-x-4">
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="hover:text-primary transition-colors duration-300" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* RIGHT COLUMN */}
          <Reveal delay={150} className="pixel-panel p-6 md:p-8">
            <h3 className="text-2xl font-semibold mb-6"> Send a Message</h3>

            {/* Success banner */}
            {sent && (
              <div
                className="mb-4 border-2 border-success bg-success/10 px-4 py-3 text-sm text-success"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Thanks for your message — I’ll get back to you soon.</span>
                </div>
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  className="w-full px-4 py-3 border-2 border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Karim Moussa..."
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Your Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full px-4 py-3 border-2 border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="karim@gmail.com"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  className="w-full px-4 py-3 border-2 border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Hello, I'd like to talk about..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="pixel-button w-full"
              >
                {isSubmitting ? "Sending..." : sent ? "Sent ✓" : "Send Message"}
                <Send size={16} />
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
};
