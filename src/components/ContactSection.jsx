import { Linkedin, Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Reveal } from "./Reveal";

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
    <section id="contact" className="py-24 px-4 relative bg-secondary/30">
      <div className="container mx-auto max-w-5xl">
        <Reveal>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">
            Get In <span className="text-primary"> Touch</span>
          </h2>

          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Feel free to reach out. I'm always open to discussing new opportunities.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* LEFT COLUMN */}
          <Reveal className="space-y-8 flex flex-col items-center">
            <h3 className="text-2xl font-semibold mb-6 text-center">Contact Information</h3>

            <div className="space-y-6 w-fit">
              {/* Email */}
              <div className="flex items-center gap-4 mx-auto">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 shrink-0">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Email</h4>
                  <a
                    href="mailto:kmoussaw@uwaterloo.ca"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    kmoussaw@uwaterloo.ca
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-center gap-4 mx-auto">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 shrink-0">
                  <Phone className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Phone</h4>
                  <a
                    href="tel:+16473253035"
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    +1 (647) 325-3035
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-4 mx-auto">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-primary/10 shrink-0">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium">Location</h4>
                  <span className="text-muted-foreground">Toronto, ON, Canada</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <h4 className="font-medium mb-4 text-center">Connect With Me</h4>
              <div className="flex space-x-4 justify-center">
                <a
                  href="https://www.linkedin.com/in/karimmoussauw/"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Linkedin className="hover:text-primary transition-colors duration-300" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* RIGHT COLUMN */}
          <Reveal delay={150} className="bg-card p-8 rounded-lg border border-border shadow-xs">
            <h3 className="text-2xl font-semibold mb-6"> Send a Message</h3>

            {/* Success banner */}
            {sent && (
              <div
                className="mb-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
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
                  className="w-full px-4 py-3 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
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
                  className="w-full px-4 py-3 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary"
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
                  className="w-full px-4 py-3 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  placeholder="Hello, I'd like to talk about..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className={cn("cosmic-button w-full flex items-center justify-center gap-2")}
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
