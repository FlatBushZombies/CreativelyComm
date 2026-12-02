import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, XCircle, PackageCheck } from "lucide-react";
import { LandingNav } from "@/components/landing/landing-nav";
import { LandingFooter } from "@/components/landing/landing-footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/shared/fade-in";
import { getPublicAudit } from "@/lib/public-audit";
import { scoreVariant } from "@/lib/readiness";
import { getChannelBrand } from "@/lib/channel-brand";
import { AuditSignupCta, AuditViewedTracker } from "./audit-cta";
import { ScoreRing } from "./score-ring";
import { AnimatedBar } from "./animated-bar";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const audit = await getPublicAudit(id);
  if (!audit) return { title: "Audit not found" };
  return {
    title: `${audit.domain} listing audit: ${audit.avgScore}% ready — CreativelyComm`,
    description: `${audit.readyCount} of ${audit.productCount} products on ${audit.domain} are ready to list across sales channels.`,
    // A share link for the store owner, not something to index.
    robots: { index: false, follow: false },
  };
}

export default async function AuditResultPage({ params }: Params) {
  const { id } = await params;
  const audit = await getPublicAudit(id);
  if (!audit) notFound();

  const variant = scoreVariant(audit.avgScore);

  return (
    <div className="min-h-screen">
      <LandingNav />
      <AuditViewedTracker auditId={audit.id} avgScore={audit.avgScore} />
      <main className="hero-gradient">
        <div className="mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
          <FadeIn>
            <p className="text-sm font-medium uppercase tracking-wide text-primary">Listing audit</p>
            <h1 className="font-display mt-2 break-words text-2xl font-medium tracking-tight sm:text-4xl">{audit.domain}</h1>
          </FadeIn>

          <FadeIn delay={0.08}>
            <Card className="mt-8 overflow-hidden">
              <CardContent className="flex flex-col items-center gap-8 p-6 sm:flex-row sm:p-8">
                <ScoreRing score={audit.avgScore} variant={variant} className="shrink-0" />
                <div className="w-full">
                  <p className="text-center text-sm text-muted-foreground sm:text-left">
                    Average readiness across {audit.channelScores.length} sales channels
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4 text-center sm:text-left">
                    <div>
                      <p className="text-2xl font-semibold">
                        {audit.readyCount}
                        <span className="text-base font-normal text-muted-foreground"> / {audit.productCount}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">products listing-ready</p>
                    </div>
                    <div>
                      <p className="text-2xl font-semibold">{audit.issuesTotal}</p>
                      <p className="text-sm text-muted-foreground">issues found</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </FadeIn>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <FadeIn delay={0.12}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">By channel</CardTitle>
                </CardHeader>
                <CardContent>
                  <StaggerContainer className="space-y-4" staggerDelay={0.06}>
                    {audit.channelScores.map((c, i) => {
                      const brand = getChannelBrand(c.slug, c.channel);
                      const Icon = brand.icon;
                      return (
                        <StaggerItem key={c.channel} className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background"
                            style={{ color: brand.color }}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between text-sm">
                              <span className="font-medium">{c.channel}</span>
                              <span className="text-muted-foreground">{c.score}%</span>
                            </div>
                            <AnimatedBar value={c.score} variant={scoreVariant(c.score)} delay={i * 60} className="mt-1.5" />
                          </div>
                        </StaggerItem>
                      );
                    })}
                  </StaggerContainer>
                </CardContent>
              </Card>
            </FadeIn>

            <FadeIn delay={0.16}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-base">What&apos;s holding listings back</CardTitle>
                </CardHeader>
                <CardContent>
                  {audit.topBlockers.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No blockers found. Nice work.</p>
                  ) : (
                    <StaggerContainer className="space-y-4" staggerDelay={0.06}>
                      {audit.topBlockers.map((b) => {
                        const brand = getChannelBrand(b.slug, b.channel);
                        const Icon = brand.icon;
                        return (
                          <StaggerItem key={`${b.channel}:${b.ruleKey}`}>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium">{b.rule}</span>
                              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2 py-0.5 text-xs font-medium">
                                <Icon className="h-3 w-3" style={{ color: brand.color }} />
                                {b.channel}
                              </span>
                              <Badge variant="destructive">
                                {b.failCount} product{b.failCount === 1 ? "" : "s"} ({Math.round(b.failRate * 100)}%)
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">{b.advice}</p>
                          </StaggerItem>
                        );
                      })}
                    </StaggerContainer>
                  )}
                </CardContent>
              </Card>
            </FadeIn>
          </div>

          {audit.worstProducts.length > 0 && audit.worstProducts[0].score < 100 && (
            <FadeIn delay={0.2}>
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-base">Products to fix first</CardTitle>
                </CardHeader>
                <CardContent>
                  <StaggerContainer className="space-y-1" staggerDelay={0.05}>
                    {audit.worstProducts.map((p, i) => {
                      const ready = p.score >= 80;
                      return (
                        <StaggerItem
                          key={`${p.title}-${i}`}
                          className="flex items-center gap-3 rounded-lg px-2 py-2 text-sm transition-colors hover:bg-accent/40"
                        >
                          {ready ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <XCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className="min-w-0 flex-1 truncate">{p.title}</span>
                          <Badge variant={scoreVariant(p.score)}>{p.score}% ready</Badge>
                        </StaggerItem>
                      );
                    })}
                  </StaggerContainer>
                </CardContent>
              </Card>
            </FadeIn>
          )}

          <FadeIn delay={0.24}>
            <Card className="mt-6 border-primary/30 bg-primary/5">
              <CardContent className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <PackageCheck className="h-4 w-4 text-primary" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-medium">
                      {audit.issuesFixable > 0
                        ? `We can clear ${audit.issuesFixable} of these ${audit.issuesTotal} issues automatically.`
                        : "Keep every listing channel-ready as your catalog grows."}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Connect your store to fix missing SKUs, tags, categories and short descriptions in one click. Photos and
                      prices stay yours to decide.
                    </p>
                  </div>
                </div>
                <AuditSignupCta auditId={audit.id} label="Fix these in one click" />
              </CardContent>
            </Card>
          </FadeIn>

          <p className="mt-6 text-xs text-muted-foreground">
            Scored from {audit.domain}&apos;s public product feed (up to the first 250 products) against default channel
            requirements: SKU, price, photos, description length, tags and category. These are practical checks, not official
            marketplace policy, and only cover what the public feed shows.{" "}
            <Link href="/audit" className="underline">
              Audit another store
            </Link>
            .
          </p>
        </div>
      </main>
      <LandingFooter />
    </div>
  );
}
