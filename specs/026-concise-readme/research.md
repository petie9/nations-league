# Research: Concise README

## Run workflow

- **Decision**: Document Node.js 24, dependency installation, archive import, then the API and frontend in separate terminals.
- **Rationale**: These are the existing default development scripts and import prepares the generated database before requests.
- **Alternatives considered**: Documenting both development and production workflows adds length without being necessary to start the project.

## Scope

- **Decision**: Keep only a short description and running instructions in the root README.
- **Rationale**: The user explicitly requested removing the lengthy material.
- **Alternatives considered**: Relocating every removed section would add unrequested documentation and preserve the original sprawl.

## Verification

- **Decision**: Check commands against the manifest and use a temporary database and alternate local ports for a smoke check.
- **Rationale**: Avoid overwriting a shared database or interfering with a running service.
- **Alternatives considered**: Importing into the default database could modify existing user data.
