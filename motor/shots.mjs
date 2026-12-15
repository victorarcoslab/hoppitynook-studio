import { lerp, mix, ease, clamp } from './engine.mjs';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
// camera move helper
const cm = (S, u, p0, l0, p1, l1, fov = 55, roll = 0) => { const e = ease(u); S.look(mix(p0, p1 || p0, e), mix(l0, l1 || l0, e), fov, roll); };
const bob = (t, k = 0) => sin(t * 2.2 + k) * .12;
const M = [24, 9]; // narrator spot near the tower
const TOP = 34.8;   // tower ledge height
// Pip's running balloons
const pipB = (S, n, t, px, pz, h) => { const P = [[-1.2, 6.2, 0], [1.1, 6.8, 2], [0, 7.6, 4], [-2, 7.4, 1], [2.1, 5.9, 5], [.6, 8.6, 6]]; for (let i = 0; i < n; i++) S.bal([px + P[i][0] + bob(t, i) * .5, P[i][1] + bob(t, i), pz - .3], .55 + (i % 3) * .12, P[i][2], h); };

export const SHOTS = [
  // 0 In this town,
  (t, u, S) => { const A = S.A; cm(S, u, [-5, 5.5, 32], [0, 5, 0], [-4, 5, 27], [0, 5, 0], 52);
    A.k1.at(-2, 3, 1.3).pose({ la: .5 + sin(t * 6) * .2 }); A.k2.at(1.6, 3, -1.3); A.k3.at(14 - t * 2.5, -2, -PI / 2).walk(t); A.k4.at(-13 + t * 2.5, 6, PI / 2).walk(t + 1); },
  // 1 every wish you say out loud
  (t, u, S) => { const A = S.A; cm(S, u, [.8, 2.0, 11.5], [0, 4.2, 3], [.4, 2.0, 10.6], [0, 4.2, 3], 48);
    A.k1.at(-1.9, 3, 1.0).pose({ la: 1.1 + sin(t * 7) * .25, laz: .2, hy: -.2 }).talk(t, 'open', 'smile'); A.k2.at(1.9, 3, -1.0).pose({ hy: .2 }).face('smile'); },
  // 2 turns into a balloon.
  (t, u, S) => { const A = S.A; cm(S, u, [2.2, 1.4, 10], [-1, 6.2, 3], [2.0, 1.3, 9.4], [-1.1, 6.6, 3], 58);
    A.k1.at(-1.9, 3, .6).pose({ hx: -.45, la: .9, laz: .3 }).face('shockup'); A.k2.at(1.9, 3, -1.0).pose({ hx: -.3, hy: .3, lean: -.12 }).face('shock');
    S.poof([-1.9, 8.2, 3], t - .1, 1.1); const r = S.pop(t - .22) * .95; if (r > 0) S.bal([-1.6 + bob(t) * .4, 8.6 + bob(t), 3], r, 0, A.k1.hand('l')); },
  // 3 It pops out over your head with a pop,
  (t, u, S) => { const A = S.A; cm(S, u, [.6, 6.2, 9.5], [-1.7, 6.8, 3], [.3, 6.5, 8.6], [-1.7, 7.2, 3], 46);
    A.k1.at(-1.9, 3, .5).pose({ hx: -.5, la: .9, laz: .3, ra: 1.0, raz: .2 }).face('shockup');
    S.bal([-1.6 + bob(t) * .4, 8.6 + bob(t), 3], .95, 0, A.k1.hand('l'));
    const tp = t - .95; S.poof([-3.0, 8.0, 3.2], tp, .9); const r = S.pop(tp - .1) * .7; if (r > 0) S.bal([-3.0 + bob(t, 2) * .3, 8.1 + bob(t, 2), 3.2], r, 1, A.k1.hand('r')); },
  // 4 and it tugs you toward whatever you wished for.
  (t, u, S) => { const A = S.A; const x = lerp(-3, 8.2, ease(u * 1.05)); cm(S, u, [x + 2, 3.2, 15], [x + 1.6, 4.6, 3], null, null, 50);
    S.cake.visible = true; S.cake.position.set(13, 0, 3);
    A.k1.at(x, 3, PI / 2).walk(t, 1.0, 16, { la: 2.3, lean: .3, hx: -.3 }).face('shock'); A.k1.inner.rotation.x = .18;
    S.bal([x + 3.2, 7.4 + bob(t), 3], .95, 0, A.k1.hand('l')); A.k2.at(-6.5, 3.4, PI / 2).pose({ la: 1.4 }).face('shock'); },
  // 5 Small wishes make tiny balloons.
  (t, u, S) => { const A = S.A; cm(S, u, [1.2, 4.6, 13.4], [.6, 5.0, 5], [1.0, 4.7, 12.4], [.6, 5.0, 5], 38);
    A.k3.at(-.4, 5, .15).pose({ la: 1.35, laz: .25, hy: .25 }).face(t > .5 ? 'smile' : 'neutral');
    S.poof([1.9, 5.3, 5.8], t - .15, .45); const r = S.pop(t - .25) * .36; if (r > 0) S.bal([1.9, 5.4 + bob(t) * .4, 5.8], r, 0, A.k3.hand('l')); },
  // 6 Big wishes make huge ones.
  (t, u, S) => { const A = S.A; cm(S, u, [4, 1.0, 16], [0, 8, 2], [3.4, 1.0, 14.5], [0, 10, 2], 66);
    const r = S.pop(t - .12) * 4.6; S.poof([0, 13, 2.5], t - .05, 4);
    const y = 1.2 + ease(u) * 1.6; A.k4.at(0, 2, .2, y).pose({ la: PI, laz: -.08, ll: sin(t * 9) * .5, rl: -sin(t * 9) * .5, ra: .4, raz: .5, hx: -.4 }).face('shock');
    if (r > 0) S.bal([0.3, y + 13.6, 2], r, 5, A.k4.hand('l')); },
  // 7 A kid once wished for no homework,
  (t, u, S) => { const A = S.A, Z = S.CZ; cm(S, u, [1.8, 4.3, Z + 12.5], [0, 3.9, Z + 4], [1.2, 4.3, Z + 11], [0, 4, Z + 4], 44);
    A.k2.at(0, Z + 4.1).sit({ la: 2.7 + sin(t * 14) * .1, ra: 2.7 - sin(t * 14) * .1, laz: .25, raz: .25, hx: -.2 }).face('shout');
    A.k1.at(-5, Z + 4.1).sit({ hy: .7 }).face('shock'); A.k3.at(5, Z + 4.1).sit({ hy: -.7 }).face('shock'); A.k4.at(-5, Z - 1.4).sit(); },
  // 8 and four hundred balloons
  (t, u, S) => { const A = S.A, Z = S.CZ; cm(S, u, [1, 7.5, Z + 15], [-1, 6, Z - 6], [.5, 7, Z + 12], [-1, 6.6, Z - 6], 56);
    A.teacher.at(-1, Z - 4.5).pose({ laz: 1.1, raz: 1.1, lean: -.1 }).face('shock'); S.poof([-1, 6, Z - 4], t - .05, 4.5);
    S.cluster([-1, 6.4, Z - 4.5], Math.round(90 * clamp((t - .12) / .5)), 5.2, t, 6);
    [['k1', -6.5], ['k2', 1.5], ['k3', 7]].forEach(([k, x]) => A[k].at(x, Z + 3, PI).sit({ la: k === 'k2' ? 2.8 : 0, ra: k === 'k2' ? 2.8 : 0 })); },
  // 9 carried his teacher out the window.
  (t, u, S) => { const A = S.A, Z = S.CZ; const e = ease(u * 1.1); const p = [lerp(-1, 9.6, e), lerp(.6, 4.6, e), Z + lerp(-4.5, -9.6, e)];
    cm(S, u, [-5, 3.6, Z + 7], [3, 6.5, Z - 8], [-3, 3.6, Z + 5], [6, 7.5, Z - 9], 58);
    A.teacher.at(p[0], p[2], .4, p[1]).pose({ la: 2.9, ra: 2.9, laz: .2, raz: .2, ll: sin(t * 13) * .8, rl: -sin(t * 13) * .8, roll: sin(t * 5) * .12 }).face('shout');
    S.cluster([p[0], p[1] + 6.2, p[2]], 60, 3.2, t, 5);
    A.k2.at(-9, Z + 1.9, PI * .8).sit({ la: 2.8, ra: 2.8 }); },
  // 10 So nobody here wishes for anything.
  (t, u, S) => { const A = S.A; cm(S, u, [.5, 3.4, 13.5], [0, 4.1, 3], [-.3, 3.4, 12.6], [0, 4.1, 3], 46);
    A.k3.at(-1.6, 1 + t * 1.6, .1).walk(t, .6, 8).face('shut'); A.k4.at(1.7, -.5 + t * 1.6, -.1).walk(t + 2, .6, 8).face('shut'); A.k1.at(-6 + t * 2.2, -5, PI / 2).walk(t).face('shut'); },
  // 11 The baker tapes his mouth shut on his birthday.
  (t, u, S) => { const A = S.A; S.cake.visible = true; S.cake.position.set(-14, 0, 4.2);
    cm(S, u, [-12.6, 4.7, 12.5], [-14, 4.5, 3], [-13.2, 4.8, 10.6], [-14, 4.8, 3], 44);
    A.baker.at(-14, 1.8).pose({ hy: sin(t * 3) * .25, la: .3, ra: .3, laz: .15, raz: .15 }).face('tape'); },
  // 12 And me?
  (t, u, S) => { const A = S.A, Z = S.CZ; cm(S, u, [0, 4.5, Z + 13], [0, 3.8, Z + 4], [0, 4.4, Z + 12], [0, 3.8, Z + 4], 40);
    A.me.at(0, Z + 4.1).sit({ la: 1.25, ra: 1.25, laz: -.35, raz: -.35 }).face(t > .25 ? 'smile' : 'neutral'); A.k4.at(-5, Z - 1.4).sit(); A.k3.at(5, Z - 1.4).sit(); },
  // 13 I'm the quietest kid in school.
  (t, u, S) => { const A = S.A, Z = S.CZ; cm(S, u, [1.2, 4.2, Z + 10.5], [0, 3.8, Z + 4], [.8, 4.1, Z + 9.4], [0, 3.85, Z + 4], 36);
    A.me.at(0, Z + 4.1).sit({ la: 1.25, ra: 1.25 + (t > .5 ? .5 : 0), laz: -.35, raz: -.35, hz: .08, hy: .15 }).face('smug'); },
  // 14 I've never made a single wish.
  (t, u, S) => { const A = S.A, Z = S.CZ; cm(S, u, [-2, 5.6, Z + 15], [0, 5, Z + 4], [-1.4, 5.4, Z + 14], [0, 5, Z + 4], 52);
    A.me.at(0, Z + 4.1).sit({ la: 1.25, ra: 1.25, laz: -.35, raz: -.35, hy: sin(t * 7) * .35 }).face('shut');
    A.k1.at(-5, Z + 4.1).sit({ la: 1.3 }).face('grin'); A.k3.at(5, Z + 4.1).sit({ ra: 1.3 }).face('smile'); A.k4.at(-5, Z - 1.4).sit({ la: 1.3 }).face('smile');
    S.bal([-4.2, 7.3 + bob(t), Z + 4.6], .7, 2, A.k1.hand('l')); S.bal([4.2, 7.8 + bob(t, 1), Z + 4.6], .6, 4, A.k3.hand('r')); S.bal([-4.2, 7.6 + bob(t, 2), Z - .9], .6, 1, A.k4.hand('l')); },
  // 15 My little sister Pip makes them all day.
  (t, u, S) => { const A = S.A; cm(S, u, [.6, 3.3, 12.5], [0, 4.2, 6], [.3, 3.3, 11.6], [0, 4.4, 6], 50);
    const y = -3.2 * (1 - ease(t / .22)); A.pip.at(0, 6, 0, y).pose({ la: 2.6, laz: .3, ra: 2.6 + sin(t * 10) * .2, raz: .3 }).face('grin'); pipB(S, 3, t, 0, 6, A.pip.hand('l')); },
  // 16 A cookie.
  (t, u, S) => { const A = S.A; cm(S, u, [2.6, 3.0, 11], [.3, 4.4, 6], null, null, 46);
    A.pip.at(0, 6, .35).pose({ la: 2.6, laz: .3, ra: 2.9, raz: .4, hx: -.25 }).talk(t, 'open', 'grin'); pipB(S, 3, t, 0, 6, A.pip.hand('l'));
    S.poof([1.6, 6.4, 6.4], t - .08, .6); const r = S.pop(t - .16) * .5; if (r > 0) S.bal([1.9, 5.6 + bob(t), 6.6], r, 5, A.pip.hand('r')); },
  // 17 A pony.
  (t, u, S) => { const A = S.A; cm(S, u, [-2.8, 2.2, 11], [-.2, 4.8, 6], null, null, 50);
    A.pip.at(0, 6, -.35).pose({ la: 2.9, laz: .4, ra: 2.9, raz: .4, hx: -.3 }).talk(t, 'open', 'grin'); pipB(S, 4, t, 0, 6, A.pip.hand('l'));
    S.bal([1.9, 5.6 + bob(t), 6.6], .5, 5, A.pip.hand('r')); S.poof([-2.2, 6.6, 6.4], t - .08, .9); const r = S.pop(t - .16) * .85; if (r > 0) S.bal([-2.3, 6.2 + bob(t, 3), 6.8], r, 6, A.pip.hand('r')); },
  // 18 A bigger cookie.
  (t, u, S) => { const A = S.A; cm(S, u, [1.4, 3.2, 14], [1.2, 4.6, 6], [1.3, 3.2, 13], [1.2, 4.8, 6], 50);
    A.pip.at(-.6, 6, .1).pose({ la: 2.9, laz: .4, ra: 2.9, raz: .4, hx: -.2 }).face('grin'); pipB(S, 6, t, -.6, 6, A.pip.hand('l'));
    S.bal([-2.9, 6.2 + bob(t, 3), 6.8], .85, 6, A.pip.hand('r')); S.poof([1.2, 8.2, 6.6], t - .3, 1.3); const r = S.pop(t - .4) * 1.25; if (r > 0) S.bal([1.0, 8.9 + bob(t, 4), 6.4], r, 5, A.pip.hand('l'));
    A.me.at(3.2, 6, -.2).pose({ ra: 2.25, raz: -.75, hx: .25, lean: .06 }).face('shut'); },
  // 19 Then, one windy morning,
  (t, u, S) => { cm(S, u, [8, 2.5, 30], [22, 9, -6], [9, 2.5, 28], [24, 20, -6], 62);
    S.kit.at(18 + t * 2.4, 0, 1.5, PI / 2); S.kit.root.position.y = Math.abs(sin(t * 12)) * .15;
    for (let i = 0; i < 3; i++) S.bal([-8 + t * 9 + i * 7, 14 + i * 4 + sin(t * 3 + i), -4 - i * 6], .7, i + 1); },
  // 20 Pip's kitten climbed the old clock tower,
  (t, u, S) => { cm(S, u, [20, 2.2, 9], [26, 8, -2], [20.5, 2.2, 8], [26, 13, -2], 56);
    const y = lerp(3.5, 13, u); S.kit.at(26 + sin(t * 8) * .12, y, -1.95); S.kit.root.rotation.set(PI / 2, PI, 0); S.kit.root.scale.setScalar(1.25); },
  // 21 and Pip climbed after it.
  (t, u, S) => { const A = S.A; cm(S, u, [29.5, 1.6, 9.5], [26, 9, -2], [29, 1.6, 9], [26, 12, -2], 56);
    const y = lerp(3, 8.5, u), s = sin(t * 9); A.pip.at(26, -1.45, PI, y).pose({ la: 2.6 + s * .45, ra: 2.6 - s * .45, ll: .5 + s * .45, rl: .5 - s * .45 });
    S.kit.at(26.3, 17 + u * 4, -1.95); S.kit.root.rotation.set(PI / 2, PI, 0); },
  // 22 She got stuck at the very top.
  (t, u, S) => { const A = S.A; cm(S, u, [32, 39.5, 8], [26, 36.6, -1.4], [31, 39, 6.6], [26, 36.8, -1.4], 52);
    A.pip.at(26, -1.3, .45, TOP - .7).sit({ ll: 1.2, rl: 1.2, la: 1.0, ra: 1.0, laz: -.4, raz: -.4, hx: .25 + sin(t * 30) * .03 }).face('scared'); A.pip.inner.position.y = -.85;
    S.kit.at(26.25, TOP + .55, -.55, .45).face('shock'); S.kit.root.scale.setScalar(.8); },
  // 23 "The ladder's too short," the fire chief said.
  (t, u, S) => { const A = S.A; S.ladder.visible = true; cm(S, u, [21.2, 7.2, 16.5], [22.6, 6.2, 4], [21.6, 7.0, 15.4], [22.8, 6.6, 4], 50);
    A.chief.at(22.4, 6, -.1).pose({ ra: 2.7, raz: .2, hy: sin(t * 5) * .2, la: .3, laz: .3 }).talk(t, 'open', 'sad');
    A.me.at(20.6, 11.6, PI).pose({ hx: -.2 }); A.k3.at(17.4, 10.4, PI * .9); A.k4.at(25.6, 10.6, -PI * .92); },
  // 24 Then, I got an idea.
  (t, u, S) => { const A = S.A; cm(S, u, [21.6, 4.9, 16], [21.2, 4.75, 10], [21.4, 4.85, 14.4], [21.2, 4.75, 10], 34);
    A.me.at(21.2, 10, 0).pose({ hx: -.12 }).face(t > .55 ? 'shockup' : 'neutral'); A.k3.at(17.6, 8, .4).face('sad'); },
  // 25 A wish would pull me straight up to her.
  (t, u, S) => { const A = S.A; cm(S, u, [24.6, 5.0, 13.4], [25.6, 14, -2], [24.7, 4.8, 13], [25.8, 20, -2], 68);
    A.me.at(M[0], M[1], PI).pose({ hx: -.55 });
    A.pip.at(26, -1.3, 0, TOP - .7).sit({ ll: 1.2, rl: 1.2 }); },
  // 26 So I shouted,
  (t, u, S) => { const A = S.A; cm(S, u, [24.6, 4.5, 15], [24, 4.7, 9], [24.4, 4.5, 14], [24, 4.75, 9], 40);
    A.me.at(M[0], M[1]).pose({ lean: -.18 * ease(u * 2), laz: .25 * ease(u * 2), raz: .25 * ease(u * 2), hx: -.15 }).face(u > .5 ? 'open' : 'shut'); },
  // 27 "I wish I had a cookie!"
  (t, u, S) => { const A = S.A; const k = sin(t * 40) * .03; cm(S, u, [22.4 + k, 2.2, 14.5], [24, 5, 9], [22.8 + k, 2.2, 13.8], [24, 5.1, 9], 52);
    A.me.at(M[0], M[1]).pose({ lean: -.25, laz: 1.0, raz: 1.0, hx: -.3, la: .2, ra: .2 }).face('shout'); },
  // 28 Pop! A tiny balloon.
  (t, u, S) => { const A = S.A; cm(S, u, [26.8, 4.9, 13.4], [25.3, 4.8, 9.2], [26.4, 4.9, 12.6], [25.3, 4.8, 9.2], 36);
    A.me.at(M[0], M[1], .5).pose({ la: 1.2, laz: .2, hy: .35, hx: .1 }).face(t > .45 ? 'shut' : 'shockup');
    S.poof([25.9, 5.1, 10], t - .04, .5); const r = S.pop(t - .14) * .3; if (r > 0) S.bal([25.9, 5.2 + bob(t) * .4, 10], r, 0, A.me.hand('l')); },
  // 29 It lifted me one inch.
  (t, u, S) => { const A = S.A; cm(S, u, [25.4, .5, 16], [24, .9, 9], [25.1, .5, 15.2], [24, .9, 9], 46);
    A.me.at(M[0], M[1], .2, .38 * ease(u * 2.2) + bob(t * 2) * .05).pose({ ll: .08, rl: -.08 }); },
  // 30 "I wish I had a pony!"
  (t, u, S) => { const A = S.A; const k = sin(t * 40) * .03; cm(S, u, [26 + k, 3.2, 14.6], [24, 5, 9], [25.6 + k, 3.2, 14], [24, 5.1, 9], 50);
    A.me.at(M[0], M[1], 0, .38).pose({ lean: -.25, laz: 1.0, raz: 1.1, hx: -.3, la: .3 }).face('shout');
    S.bal([25.4, 6.2 + bob(t), 9.4], .3, 0, A.me.hand('l')); },
  // 31 Two inches.
  (t, u, S) => { const A = S.A; cm(S, u, [24.2, 2.6, 20], [24, 4.2, 9], [24.2, 2.6, 19], [24, 4.2, 9], 44);
    const y = .38 + .4 * ease(u * 2.5) + bob(t * 2) * .05; A.me.at(M[0], M[1], 0, y).pose({ la: .5, ra: .5, laz: .5, raz: .5 }).face('shut');
    S.bal([25.9, 6.0 + y + bob(t), 9.3], .3, 0, A.me.hand('l')); S.poof([22.1, 5.9, 9.3], t - .03, .5); const r = S.pop(t - .12) * .36; if (r > 0) S.bal([22.1, 6.1 + y + bob(t, 2), 9.3], r, 6, A.me.hand('r')); },
  // 32 I was out of small wishes.
  (t, u, S) => { const A = S.A; cm(S, u, [22.4, 5.4, 14], [24.1, 5.6, 9], [22.8, 5.4, 13.2], [24.1, 5.6, 9], 40);
    A.me.at(M[0], M[1], 0, .78).pose({ la: .5, ra: .5, laz: .5, raz: .5, hy: sin(t * 3.5) * .45, hx: -.1 }).face('sad');
    S.bal([25.9, 6.8 + bob(t), 9.3], .3, 0, A.me.hand('l')); S.bal([22.1, 6.9 + bob(t, 2), 9.3], .36, 6, A.me.hand('r')); },
  // 33 Except one.
  (t, u, S) => { const A = S.A; cm(S, u, [24.5, 5.5, 14], [24, 5.5, 9], [24.3, 5.5, 13], [24, 5.5, 9], 24);
    A.me.at(M[0], M[1], 0, .78).pose({ hx: .12 }).face('neutral'); },
  // 34 The one I'd never said out loud.
  (t, u, S) => { const A = S.A; cm(S, u, [24.9, 6.4, 13.6], [25.4, 16, -3], [24.8, 6.3, 13.2], [25.5, 19, -3], 62);
    A.me.at(M[0], M[1], PI, .78).pose({ hx: -.5 }); A.pip.at(26, -1.3, 0, TOP - .7).sit({ ll: 1.2, rl: 1.2 }); },
  // 35 I closed my eyes and shouted,
  (t, u, S) => { const A = S.A; cm(S, u, [23.6, 5.3, 14], [24, 5.5, 9], [23.8, 5.3, 13], [24, 5.5, 9], 30);
    A.me.at(M[0], M[1], 0, .78).pose({ la: .9 * ease(u * 2), ra: .9 * ease(u * 2), laz: -.2, raz: -.2, lean: -.1 * ease(u * 2), hx: .1 }).face('shut'); },
  // 36 "I wish I was brave, like my little sister!"
  (t, u, S) => { const A = S.A; const k = sin(t * 43) * .04;
    if (u < .5) cm(S, u * 2, [24 + k, 3.2, 17], [24, 5.6, 9], [24 + k, 3.6, 13.6], [24, 5.7, 9], 46); else cm(S, u * 2 - 1, [25.2 + k, 4.6, 13.2], [24, 5.9, 9], [25 + k, 4.8, 12.4], [24, 6.0, 9], 40);
    A.me.at(M[0], M[1], 0, .78).pose({ lean: -.2, laz: 1.15 + sin(t * 20) * .06, raz: 1.15 - sin(t * 20) * .06, hx: -.12, la: .2, ra: .2, ll: .1, rl: -.1 }).face('shout'); },
  // 37 The ground shook. Pop!
  (t, u, S, d) => { const A = S.A; const sh = (u < .62 ? 1 : .2); const k = sin(t * 47) * .22 * sh, k2 = cos(t * 39) * .16 * sh;
    S.look([24 + k, 2.2 + k2, 25], [24 + k, 6 + k2, 9], 56, k * .06);
    A.me.at(M[0], M[1], 0, .0).pose({ laz: .7, raz: .7, ll: .15, rl: -.15 }).face('shock'); A.k3.at(15.5, 6, .3).pose({ laz: .8, raz: .8 }).face('shock'); A.chief.at(31.5, 7, -.3).pose({ laz: .8, raz: .8 }).face('shock');
    S.poof([24, 13, 9], t - d * .7, 5.5); },
  // 38 A balloon the size of a house
  (t, u, S) => { const A = S.A; cm(S, u, [18.5, 1.2, 21], [23.6, 11, 9], [19, 1.2, 20], [23.8, 12.5, 9], 70);
    const r = S.pop(t + .12) * 6; A.me.at(M[0], M[1], -.3, .3 + u * .8).pose({ la: PI - .05, hx: -.5, ra: .3, raz: .4 }).face('shockup');
    S.bal([24.6, 17.5 + bob(t) + u, 9], r, 0, A.me.hand('l')); },
  // 39 lifted me over the rooftops,
  (t, u, S) => { const A = S.A; const e = ease(u); const p = [lerp(14, 20, e), lerp(11, 24, e), lerp(14, 6, e)];
    S.look([p[0] + 6, p[1] + 5, p[2] + 9], [p[0], p[1] + 4.4, p[2]], 62);
    A.me.at(p[0], p[2], .5, p[1]).pose({ la: PI - .05, ll: sin(t * 6) * .5, rl: -sin(t * 6) * .5, ra: .5, raz: .6, roll: sin(t * 3) * .1 }).face('grin');
    S.bal([p[0] + .8, p[1] + 16.5, p[2]], 6, 0, A.me.hand('l')); },
  // 40 right to the top of the tower.
  (t, u, S) => { const A = S.A; const e = ease(u * 1.15); const p = [lerp(33, 28.3, e), lerp(31, TOP, e), lerp(3, -1.4, e)];
    cm(S, u, [34, 38.5, 10], [27, 37.4, -1.4], [33, 38.5, 9], [27, 37.6, -1.4], 56);
    A.me.at(p[0], p[2], -.5, p[1]).pose({ la: PI - .05, ll: (1 - e) * sin(t * 6) * .5, rl: -(1 - e) * sin(t * 6) * .5 }).face('grin');
    S.bal([p[0] + .8, p[1] + 16.5, p[2]], 6, 0, A.me.hand('l'));
    A.pip.at(26, -1.3, .6, TOP - .7).sit({ ll: 1.2, rl: 1.2, hx: -.35, hy: .3, la: u > .5 ? 2.6 : 0 }).face(u > .5 ? 'grin' : 'shockup'); S.kit.at(26.25, TOP + .55, -.55, .45); S.kit.root.scale.setScalar(.8); },
  // 41 Pip grabbed my hand.
  (t, u, S) => { const A = S.A; cm(S, u, [27.4, 37.6, 8.4], [27, 38.4, -1.4], [27.3, 37.7, 7.4], [27, 38.5, -1.4], 44);
    A.pip.at(25.7, -1.4, .9, TOP).pose({ la: 1.9 * ease(u * 3), laz: -.1, hx: -.3 }).face('smile');
    A.me.at(28.4, -1.4, -.9, TOP + .1).pose({ la: PI - .05, ra: 1.25 * ease(u * 3), hx: .2 }).face('smile'); S.bal([29.2, TOP + 16.6, -1.4], 6, 0, A.me.hand('l')); S.kit.at(24.6, TOP, -.8, .6); S.kit.root.scale.setScalar(.8); },
  // 42 "You're already brave, you dummy!"
  (t, u, S) => { const A = S.A; cm(S, u, [26.6, 38.3, 4], [25.8, 38.35, -1.4], [26.4, 38.3, 3.2], [25.8, 38.35, -1.4], 30);
    A.pip.at(25.7, -1.4, .25, TOP).pose({ la: 1.2, laz: -.2, hz: sin(t * 6) * .08, hx: -.1 }).talk(t, 'grin', 'smile'); S.kit.at(24.5, TOP, -1, .4); S.kit.root.scale.setScalar(.8); },
  // 43 Pop! A second giant balloon.
  (t, u, S) => { const A = S.A; cm(S, u, [42, 33, 34], [27, 45, -1], [41, 33, 32], [27, 46, -1], 62);
    A.pip.at(25.7, -1.4, .5, TOP).pose({ ra: PI - .05 }).face('shockup'); A.me.at(28.4, -1.4, -.5, TOP + .1).pose({ la: PI - .05 }).face('grin');
    S.bal([30.4, TOP + 16.6, -1.4], 6, 0, A.me.hand('l')); S.poof([23, TOP + 13, -1], t - .03, 6); const r = S.pop(t - .14) * 5.6; if (r > 0) S.bal([21.2, TOP + 15.2, -1.4], r, 1, A.pip.hand('r')); },
  // 44 We floated home side by side.
  (t, u, S) => { const A = S.A; const x = lerp(22, 9, u);
    S.look([x - 9, 15, 38], [x + 2.5, 27, 6], 62);
    A.me.at(x + 5.5, 6, -.3, 20 + bob(t) * 2).pose({ la: PI - .05, ll: sin(t * 4) * .35, rl: -sin(t * 4) * .35, ra: .6, raz: .7 }).face('grin'); S.bal([x + 6.4, 36.6 + bob(t) * 2, 6], 6, 0, A.me.hand('l'));
    A.pip.at(x - 4.5, 8, .3, 19 + bob(t, 2) * 2).pose({ ra: PI - .05, ll: -sin(t * 4) * .35, rl: sin(t * 4) * .35, la: 1.3 }).face('grin'); S.bal([x - 5.4, 34.4 + bob(t, 2) * 2, 8], 5.6, 1, A.pip.hand('r'));
    const h = A.pip.hand('l'); S.kit.at(h.x, h.y - .2, h.z + .3, .3); S.kit.root.scale.setScalar(.8); },
  // 45 The kitten took one look down
  (t, u, S) => { const A = S.A; cm(S, u, [11.6, 22.2, 13.4], [10.5, 21.3, 8.9], [11.3, 22.2, 12.6], [10.5, 21.2, 8.9], 30);
    A.pip.at(10, 8, .2, 19).pose({ ra: PI - .05, la: 1.35 }).face('smile'); S.bal([9.2, 34.4, 8], 5.6, 1, A.pip.hand('r'));
    S.kit.at(10.6, 20.55, 9.2, .5).face(u > .35 ? 'shock' : 'n'); S.kit.root.scale.setScalar(.85); S.kit.root.rotation.x = u > .35 ? .5 : .1; },
  // 46 and fainted.
  (t, u, S) => { const A = S.A; cm(S, u, [11.2, 22, 13], [10.5, 21.2, 8.9], null, null, 30);
    A.pip.at(10, 8, .2, 19).pose({ ra: PI - .05, la: 1.35, hx: .3, hy: .3 }).face('shock'); S.bal([9.2, 34.4, 8], 5.6, 1, A.pip.hand('r'));
    const e = ease(t / .25); S.kit.at(10.6, 20.55 + e * .35, 9.2, .5).face('x'); S.kit.root.scale.setScalar(.85); S.kit.root.rotation.z = e * PI * .5; },
  // 47 It hasn't climbed anything since.
  (t, u, S) => { const A = S.A; cm(S, u, [.6, .9, 12.6], [0, 1.2, 6], [.4, .9, 11.6], [0, 1.2, 6], 40);
    S.kit.at(0, 1.0, 6.4, 0).face('x'); S.kit.root.rotation.set(0, .5, PI); S.kit.root.scale.setScalar(1.1); S.kit.root.position.y = 1.62;
    A.pip.at(-1.9, 4.6, .3).pose({ ra: 2.6 }); A.me.at(2.1, 4.4, -.3).pose({ la: 2.6 });
    S.bal([-3.6, 9 + bob(t), 5.4], 1.4, 1, A.pip.hand('r')); S.bal([3.8, 9.4 + bob(t, 2), 5.4], 1.5, 0, A.me.hand('l')); },
];
