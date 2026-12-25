import type { StyleTextOptions } from 'node:util';

/**
 * Окраска отчёта задаётся явно: без неё `styleText` смотрит на TTY и на `FORCE_COLOR` в окружении
 * потребителя, из-за чего один и тот же прогон в терминале и в файле выглядел бы по-разному.
 * `validateStream: false` — документированный способ снять эту проверку: коды ставятся всегда, а
 * окружение процесса потребителя остаётся неизменным, как и в `1.0.0`, где вместо этого писался
 * `process.env.FORCE_COLOR`.
 */
const COLORIZE = { validateStream: false } satisfies StyleTextOptions;

export { COLORIZE };
