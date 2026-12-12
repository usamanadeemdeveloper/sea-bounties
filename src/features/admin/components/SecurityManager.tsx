'use client';

import { Ban, ShieldAlert, ShieldCheck, Unlock } from 'lucide-react';
import { useState } from 'react';
import type { AdminSecurityOverview, BlockedIpEntry } from '../repositories/security.repository';
import { banIpAction, unbanIpAction } from '../actions/security.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SecurityManagerProps {
  security: AdminSecurityOverview;
}

function formatExpiry(expiresAt: string | null): string {
  if (!expiresAt) return 'Permanent';
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  const hours = Math.ceil(ms / (60 * 60 * 1000));
  return hours >= 24 ? `${Math.ceil(hours / 24)}d left` : `${hours}h left`;
}

function isCurrentlyActive(entry: BlockedIpEntry): boolean {
  if (!entry.isActive) return false;
  if (!entry.expiresAt) return true;
  return new Date(entry.expiresAt).getTime() > Date.now();
}

export function SecurityManager({ security }: SecurityManagerProps) {
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [prefillIp, setPrefillIp] = useState('');
  const [durationHours, setDurationHours] = useState('24');

  const banForm = useAdminActionForm(banIpAction, {
    onSuccess: () => setBanDialogOpen(false),
  });
  const unbanForm = useAdminActionForm(unbanIpAction);

  const activeBans = security.blockedIps.filter(isCurrentlyActive);

  const openBanDialog = (ip = '') => {
    setPrefillIp(ip);
    setDurationHours('24');
    setBanDialogOpen(true);
  };

  return (
    <div className="space-y-6">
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

      {/* Banned IPs */}
      <div className="space-y-3">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-ocean-950">
          <ShieldAlert className="h-4 w-4 text-coral-600" />
          Blocked IPs ({security.blockedIps.length})
        </h3>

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
                const active = isCurrentlyActive(entry);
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
                            {active ? formatExpiry(entry.expiresAt) : 'Unbanned'}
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
              <Table>
                <TableHeader className="bg-sand-50/80">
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
                    const active = isCurrentlyActive(entry);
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
                            {active ? formatExpiry(entry.expiresAt) : 'Unbanned'}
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

      {/* Flagged Rate-Limit Activity */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-ocean-950">
          Rate-Limit Strikes ({security.flaggedIps.length})
        </h3>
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
              <Table>
                <TableHeader className="bg-sand-50/80">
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

      {/* Manual Ban Dialog */}
      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent className="rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ocean-950">
              Block IP Address
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              Immediately block an abusive IP across checkout, login, and AI endpoints.
            </DialogDescription>
          </DialogHeader>

          <form key={prefillIp || 'manual-ban'} action={banForm.formAction} className="space-y-4">
            {banForm.state.status === 'error' && banForm.state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {banForm.state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">IP Address</Label>
              <Input
                name="ipAddress"
                defaultValue={prefillIp}
                required
                placeholder="e.g. 203.0.113.42"
                className="h-10 rounded-xl border-sand-200 bg-white font-mono text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Duration</Label>
              <Select
                name="durationHours"
                value={durationHours}
                onValueChange={(v) => v !== null && setDurationHours(v)}
                items={[
                  { value: '24', label: '24 Hours' },
                  { value: '168', label: '7 Days' },
                  { value: '', label: 'Permanent' },
                ]}
              >
                <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24">24 Hours</SelectItem>
                  <SelectItem value="168">7 Days</SelectItem>
                  <SelectItem value="">Permanent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Reason</Label>
              <Input
                name="reason"
                required
                placeholder="e.g. Repeated fake COD orders"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm"
              />
            </div>

            <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
              <Button type="button" variant="outline" onClick={() => setBanDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="secondary" disabled={banForm.isPending}>
                {banForm.isPending ? 'Blocking...' : 'Block IP'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
