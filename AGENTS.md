<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Doctor identity is editable independently of team approval; clinical records and private patient documents require team access enforced by database policies.
- Medical uploads use a private patient-documents bucket with patient-ID folders and temporary signed download links; never expose public patient document URLs.
- Website language is provided by a shared React language context and static translation catalog; translate display labels only, never stored identifiers or patient-authored clinical content.
- Public announcement attachments use a server function accepting only an announcement ID, authorizing the stored path through public row visibility before issuing a short-lived signed link; direct storage reads stay administrator-only to protect unpublished uploads.
- Profile fields must be added through a database migration and generated types refreshed by platform tools; hand-editing types would hide missing live columns.
