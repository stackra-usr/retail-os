# Retail OS operations

This runbook records the operational checks that remain after the three implementation milestones.
It does not replace live provider setup, hardware proofs or a pilot decision.

## Before a pilot

Decide and record: launch jurisdiction, fiscal and tax rules, currency, payment provider, supported
devices and offline policy. The first cash path uses AED, inclusive tax at 500 basis points and
half-up rounding. Those values live in checkout settings, not in sale-path literals.

## Identity

Create separate staging and production ZITADEL projects. Disable self-registration, require MFA for
privileged staff, register callback and logout URLs, and store the three identity secrets in the
deployment secret store. Never paste secret values into chat, commits or logs.

## Backup, migration and rollback

Rehearse Postgres backup restoration, `pnpm db:migrate` on a copy of production data, secret
rotation, staged deployment and rollback. Tenant-owned tables rely on forced row policies. Prove the
non-owner database role without RLS bypass before a pilot.

## Monitoring

Watch identity failures, payment uncertainty, drawer variance, inventory conflicts, sale outbox age
and webhook dead letters. Keep credentials, PINs, device secrets and customer data out of logs.

## Marketplace delivery

A committed sale writes a POS outbox row with ids only. Integrations records a delivery for an
active installation, retries the same event id, and cancels the retry when the installation is
revoked. Live OAuth and signed webhook dispatch still need the hosted connection store and vault.
