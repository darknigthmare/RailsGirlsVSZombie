# Development rules
Preserve the design archive linked in README. Prioritize Classic Siege. Use original/licensed assets. All heroines are adults. Separate optional glamour from violence. Mark placeholders honestly. Test before claiming completion. No production deployment without approval.

## Game bible
Read `docs/bible/README.md` before design or gameplay work. Classic Siege numbers live in `docs/bible/data/classic-siege.json`; run `npm test` after changing the bible. Record any changed decision in `docs/bible/17-decisions.md`.

## Shared skills
Consult relevant `.agents/skills/*/SKILL.md` before implementation. Imported from darknigthmare/yautja-la-longue-chasse; adapt project-specific paths and verify referenced scripts before use. Do not execute external installers blindly. Prioritize game-feel, tower-defense, game-ai, create-game-assets, 3dviz-pro-max and performance-optimization.
