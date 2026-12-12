'use client';

import { Ban, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { AdminSecurityOverview, BlockedIpEntry } from '../repositories/security.repository';
import { unbanIpAction } from '../actions/security.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SecurityBanDialog } from './SecurityBanDialog';

interface SecurityManagerProps {
  security: AdminSecurityOverview;
}

function formatExpiry(expiresAt: string | null, now: number): string {
  if (!expiresAt) return 'Permanent';
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return 'Expired';
  const hours = Math.ceil(ms / (60 * 60 * 1000));
  return hours >= 24 ? `${Math.ceil(hours / 24)}d left` : `${hours}h left`;
}

function isCurrentlyActive(entry: BlockedIpEntry, now: number): boolean {
  if (!entry.isActive) return false;
  if (!entry.expiresAt) return true;
  return new Date(entry.expiresAt).getTime() > now;
}

export function SecurityManager({ security }: SecurityManagerProps) {
  const [now] = useState(() => Date.now());
  const [activeView, setActiveView] = useState<'blocked' | 'strikes'>('blocked');
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [prefillIp, setPrefillIp] = useState('');

  const unbanForm = useAdminActionForm(unbanIpAction);
  const activeBans = security.blockedIps.filter((entry) => isCurrentlyActive(entry, now));

  const openBanDialog = (ip = '') => {
    setPrefillIp(ip);
    setBanDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            IP &amp; Bot Security ({activeBans.length} active bans)
          </h2>
          <p className="text-xs text-ocean-900/70">
            AI automatically triages repeated rate-limit breaches, Turnstile failures, and timing anomalies. Unban any IP anytime.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => openBanDialog('')}
          className="w-full sm:w-auto"
        >
          <Ban className="h-4 w-4 text-coral-600" />
          Block IP Manually
        </Button>
      </div>

      <div className="inline-flex rounded-xl border border-sand-200 bg-sand-50 p-1">
        <button
          type="button"
          onClick={() => setActiveView('blocked')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeView === 'blocked'
              ? 'bg-white text-ocean-950 shadow-sm'
              : 'text-ocean-900/70 hover:text-ocean-950'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5 text-coral-600" />
          Blocked IPs ({security.blockedIps.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveView('strikes')}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeView === 'strikes'
              ? 'bg-white text-ocean-950 shadow-sm'
              : 'text-ocean-900/70 hover:text-ocean-950'
          }`}
        >
          Rate-Limit Strikes ({security.flaggedIps.length})
        </button>
      </div>

      {activeView === 'blocked' ? (
        <div className="space-y-3">
          {security.blockedIps.length === 0 ? (
            <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
              <CardContent className="flex items-center gap-2.5 p-5 text-xs text-ocean-900/70">
                <ShieldCheck className="h-4 w-4 text-ocean-600" />
                No IPs are currently blocked.
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {security.blockedIps.map((entry) => {
                  const active = isCurrentlyActive(entry, now);
                  return (
                    <Card
                      key={entry.ipAddress}
                      className="rounded-2xl border border-sand-200 bg-white shadow-sm"
                    >
                      <CardContent className="space-y-2.5 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-bold text-ocean-950">
                            {entry.ipAddress}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <Badge variant="sand">{entry.bannedBy.toUpperCase()}</Badge>
                            <Badge variant={active ? 'coral' : 'ocean'}>
                              {active ? formatExpiry(entry.expiresAt, now) : 'Unbanned'}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-xs text-ocean-900/75">{entry.reason}</p>
                        <div className="flex items-center justify-between text-[11px] text-ocean-900/60">
                          <span>{entry.strikes} strikes</span>
                          {active && (
                            <form action={unbanForm.formAction}>
                              <input type="hidden" name="ipAddress" value={entry.ipAddress} />
                              <Button
                                type="submit"
                                variant="outline"
                                size="xs"
                                disabled={unbanForm.isPending}
                              >
                                <Unlock className="h-3 w-3" />
                                Unban
                              </Button>
                            </form>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
                <Table containerClassName="max-h-[388px] overflow-y-auto">
                  <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
                    <TableRow className="border-sand-200 hover:bg-transparent">
                      <TableHead className="px-4 text-xs font-bold text-ocean-900">IP Address</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Source</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Reason</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Strikes</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
                      <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {security.blockedIps.map((entry) => {
                      const active = isCurrentlyActive(entry, now);
                      return (
                        <TableRow key={entry.ipAddress} className="border-sand-100">
                          <TableCell className="px-4 font-mono text-xs font-semibold text-ocean-950">
                            {entry.ipAddress}
                          </TableCell>
                          <TableCell>
                            <Badge variant="sand">{entry.bannedBy.toUpperCase()}</Badge>
                          </TableCell>
                          <TableCell className="max-w-xs text-xs text-ocean-900/80">
                            {entry.reason}
                          </TableCell>
                          <TableCell className="text-xs font-semibold text-ocean-950">
                            {entry.strikes}
                          </TableCell>
                          <TableCell>
                            <Badge variant={active ? 'coral' : 'ocean'}>
                              {active ? formatExpiry(entry.expiresAt, now) : 'Unbanned'}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 text-right">
                            {active ? (
                              <form action={unbanForm.formAction} className="inline-block">
                                <input type="hidden" name="ipAddress" value={entry.ipAddress} />
                                <Button
                                  type="submit"
                                  variant="outline"
                                  size="sm"
                                  disabled={unbanForm.isPending}
                                >
                                  <Unlock className="h-3.5 w-3.5" />
                                  Unban
                                </Button>
                              </form>
                            ) : (
                              <span className="text-xs text-ocean-900/50">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Card>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {security.flaggedIps.length === 0 ? (
            <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
              <CardContent className="p-5 text-xs text-ocean-900/70">
                No suspicious rate-limit strikes recorded yet.
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {security.flaggedIps.map((row) => (
                  <Card
                    key={row.rateKey}
                    className="rounded-2xl border border-sand-200 bg-white shadow-sm"
                  >
                    <CardContent className="space-y-2.5 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-ocean-950">
                          {row.ipAddress}
                        </span>
                        <Badge variant="sand">{row.scope}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-ocean-900/75">
                        <span>{row.attemptCount} attempts · {row.strikeCount} strikes</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => openBanDialog(row.ipAddress)}
                        >
                          <Ban className="h-3 w-3 text-coral-600" />
                          Ban IP
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
                <Table containerClassName="max-h-[388px] overflow-y-auto">
                  <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
                    <TableRow className="border-sand-200 hover:bg-transparent">
                      <TableHead className="px-4 text-xs font-bold text-ocean-900">IP Address</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Scope</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Attempts</TableHead>
                      <TableHead className="text-xs font-bold text-ocean-900">Strikes</TableHead>
                      <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {security.flaggedIps.map((row) => (
                      <TableRow key={row.rateKey} className="border-sand-100">
                        <TableCell className="px-4 font-mono text-xs font-semibold text-ocean-950">
                          {row.ipAddress}
                        </TableCell>
                        <TableCell>
                          <Badge variant="sand">{row.scope}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-ocean-900/75">{row.attemptCount}</TableCell>
                        <TableCell className="text-xs font-bold text-coral-600">
                          {row.strikeCount}
                        </TableCell>
                        <TableCell className="px-4 text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openBanDialog(row.ipAddress)}
                          >
                            <Ban className="h-3.5 w-3.5 text-coral-600" />
                            Ban IP
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Card>
            </>
          )}
        </div>
      )}

      <SecurityBanDialog
        open={banDialogOpen}
        onOpenChange={setBanDialogOpen}
        prefillIp={prefillIp}
      />
    </div>
  );
}
