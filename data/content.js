window.QGPT_CONTENT = {
 "formalisms": [
  {
   "id": "adiabatic",
   "group": "Density matrix",
   "name": "Adiabatic switching",
   "also": "Same as the Green’s-function continuation \\(\\omega_{1,2}\\to\\omega_{1,2}+i\\eta\\).",
   "eq": "\\(\\omega_{1,2,\\dots}\\to\\omega_{1,2,\\dots}+\\dfrac{i}{\\tau}\\)",
   "blurb": "The field is switched on at the rate \\(1/\\tau\\). The occupation only drifts, \\(f_n(\\mathbf k-\\mathbf A)\\), and the dressed state pumps.",
   "refs": [
    "das2023intrinsic",
    "ahmad2026length",
    "wang2024intrinsic"
   ]
  },
  {
   "id": "bath",
   "group": "Green’s function",
   "name": "Fermionic bath",
   "also": "Wide-band bath, \\(\\Sigma^R=-i\\Gamma\\equiv-i/2\\tau\\).",
   "eq": "Constant self-energy \\(\\Sigma^R=-i\\Gamma\\)",
   "blurb": "The occupation relaxes toward the quasi-equilibrium \\(f^{\\rm q.e.}_n\\) of the dressed band. No pumping at dc; only static cells enter.",
   "refs": [
    "kitamura2026quantum",
    "guo2026dissipation",
    "ulrich2026quantum",
    "shibata2026second",
    "michishita2022dissipation"
   ]
  },
  {
   "id": "continuation",
   "group": "Green’s function",
   "name": "Analytic continuation",
   "also": "Velocity-gauge Green’s function with \\(\\omega_{1,2}\\to\\omega_{1,2}+i\\eta\\); this is adiabatic switching (main text, Table II) and has the same layers.",
   "eq": "\\(\\omega_{1,2,\\dots}\\to\\omega_{1,2,\\dots}+i\\eta\\)",
   "blurb": "The clean-limit response continued to \\(\\omega+i\\eta\\). Same layers as adiabatic switching.",
   "sameAs": "adiabatic",
   "refs": [
    "kaplan2023unifying",
    "zhang2026nonlinear"
   ]
  },
  {
   "id": "sc_dressed",
   "group": "Semiclassical",
   "name": "Relaxation to \\(f_0(\\tilde\\varepsilon)\\)",
   "also": "Boltzmann equation, dressed energy in the equilibrium.",
   "eq": "\\((\\partial_t+\\mathbf E\\cdot\\nabla_{\\mathbf k})f=-\\dfrac{f-f_0(\\tilde\\varepsilon)}{\\tau}\\)",
   "blurb": "Static dressed velocity, no pumping. The quasi-equilibrium keeps only the shift from the dressed dispersion, \\(\\delta f^{\\varepsilon}_n\\).",
   "refs": [
    "xiao2025proper",
    "tang2026absence",
    "wei2026intrinsic",
    "qiang2026clarification"
   ]
  },
  {
   "id": "sc_bare",
   "group": "Semiclassical",
   "name": "Relaxation to bare \\(f_0\\)",
   "also": "Boltzmann equation, unperturbed energy in the equilibrium.",
   "eq": "\\((\\partial_t+\\mathbf E\\cdot\\nabla_{\\mathbf k})f=-\\dfrac{f-f_0(\\varepsilon)}{\\tau}\\)",
   "blurb": "Static dressed velocity, no pumping, and no shift of the quasi-equilibrium.",
   "refs": [
    "jia2024equivalence",
    "farrag2026high",
    "kaplan2024unification"
   ]
  },
  {
   "id": "sc_nograd",
   "group": "Semiclassical",
   "name": "Bare \\(f_0\\), no \\(\\nabla_{\\mathbf k}\\tilde\\varepsilon\\)",
   "also": "Boltzmann equation with bare \\(f_0\\) and the anomalous velocity only.",
   "eq": "\\(\\dot{\\mathbf r}=\\nabla_{\\mathbf k}\\varepsilon+\\mathbf E\\times\\tilde{\\bm\\Omega}\\)",
   "blurb": "Drops the gradient of the dressed energy: \\(\\tilde{\\bm v}^{(j)}_n=\\mathbf E\\times\\tilde{\\bm\\Omega}^{(j-1)}_n\\) for \\(j\\ge1\\).",
   "refs": [
    "gao2014field",
    "wang2021intrinsic",
    "liu2021intrinsic"
   ]
  },
  {
   "id": "rta",
   "group": "Density matrix",
   "name": "Relaxation to \\(\\rho_0\\)",
   "also": "Relaxation toward \\(\\rho_0=\\sum_nf_nP_n\\).",
   "eq": "\\(\\partial_t\\rho+i[H,\\rho]=-\\dfrac{\\rho-\\rho_0}{\\tau}\\)",
   "blurb": "State and occupation no longer separate at \\(\\tau^{N-2}\\): a quantum geometric Fermi-sea term appears.",
   "refs": [
    "terada2025problem"
   ]
  }
 ],
 "layers": [
  {
   "L": 0,
   "short": "Drude",
   "name": "Nonlinear Drude",
   "what": "derivatives of the band dispersion, \\(\\partial^{N+1}\\varepsilon\\)"
  },
  {
   "L": 1,
   "short": "Berry curvature",
   "name": "Berry curvature multipole",
   "what": "multipoles of the Berry curvature, \\(\\partial^{N-1}\\Omega\\)"
  },
  {
   "L": 2,
   "short": "BCP",
   "name": "Berry connection polarizability multipole",
   "what": "multipoles of the dressed Berry connection cells with \\(N'+r'=L-1\\)"
  }
 ],
 "named": {
  "1,0": {
   "name": "Drude conductivity",
   "refs": []
  },
  "1,2": {
   "name": "Quantum geometric capacitance",
   "note": "The Thouless pumping of the positional shift \\(\\tilde{\\mathcal A}^{(1,0)}_a=G_{ab}E_b\\): a polarization current.",
   "refs": [
    "komissarov2024quantum",
    "kingsmith1993theory",
    "resta1994macroscopic"
   ]
  },
  "1,1": {
   "name": "Intrinsic anomalous Hall conductivity",
   "note": "The only layer at a non-negative power of \\(\\tau\\) that is a Fermi-sea term.",
   "refs": [
    "nagaosa2010anomalous"
   ]
  },
  "2,0": {
   "name": "Second-order nonlinear Drude conductivity",
   "note": "Adiabatic switching gives \\(\\tfrac12\\langle\\partial_a\\partial_b\\partial_c\\varepsilon_n\\rangle\\); the bath and semiclassics give \\(\\langle\\partial_a\\partial_b\\partial_c\\varepsilon_n\\rangle\\).",
   "refs": []
  },
  "2,1": {
   "name": "Berry curvature dipole (nonlinear Hall effect)",
   "note": "The same in every formalism.",
   "refs": [
    "sodemann2015quantum"
   ]
  },
  "2,2": {
   "name": "Intrinsic second-order conductivity",
   "note": "The disputed \\(\\tau^0\\) term: the first layer where the formalisms differ.",
   "refs": [
    "gao2014field"
   ]
  },
  "3,3": {
   "name": "Intrinsic third-order conductivity",
   "note": "In adiabatic switching: the dipole of \\(\\tilde{\\mathcal A}^{(2,0)}\\) together with \\(\\partial^2\\tilde{\\mathcal A}^{(1,1)}\\). With a bath only the static cell \\(\\tilde{\\mathcal A}^{(2,0)}\\) enters, plus the shifted quasi-equilibrium.",
   "refs": [
    "xiang2022third",
    "mandal2024quantum"
   ]
  }
 },
 "cells": {
  "1,r": {
   "tex": "\\tilde{\\mathcal A}^{(1,r)}_{a;b}=2\\,\\mathrm{Re}\\bigl[(-i)^r\\mathcal Q^{(r+1)}_{ab}\\bigr]\\propto\\begin{cases}g^{(r+1)}_{ab},&r\\ \\text{even}\\\\ \\Omega^{(r+1)}_{ab},&r\\ \\text{odd}\\end{cases}",
   "uses": [
    "Q"
   ]
  },
  "1,0": {
   "tex": "\\tilde{\\mathcal A}^{(1,0)}_{a;b}=G_{ab}=2g^{(1)}_{ab}",
   "name": "Berry connection polarizability (positional shift)",
   "uses": [
    "Q"
   ],
   "refs": [
    "gao2014field",
    "komissarov2024quantum"
   ]
  },
  "2,0": {
   "tex": "\\tilde{\\mathcal A}^{(2,0)}_{a;bc}=3\\bigl[\\mathcal C''^{(1)}-\\mathcal L'^{(1)}\\bigr]_{(abc)}+\\tfrac12\\partial_c\\Omega^{(2)}_{ab}",
   "name": "Second-order static cell; its symmetric part is the tensor of the third-order intrinsic Hall effect",
   "uses": [
    "C",
    "L3",
    "Q"
   ],
   "refs": [
    "xiang2022third"
   ]
  },
  "2,1": {
   "tex": "\\tilde{\\mathcal A}^{(2,1)}_{a;bc}=-6\\bigl[\\mathcal C'^{(2)}_{abc}-\\mathcal C'^{(2)}_{(abc)}\\bigr]+3\\,\\partial_{(a}g^{(3)}_{bc)}-6\\bigl[\\mathcal L''^{(2)}_{abc}-\\mathcal L''^{(2)}_{(abc)}\\bigr]",
   "uses": [
    "C",
    "L3",
    "Q"
   ]
  },
  "3,0": {
   "tex": "\\begin{aligned}\\tilde{\\mathcal A}^{(3,0)}_{a;bcd}={}&-\\tfrac43\\,\\partial_a\\mathcal C'^{(2)}_{bcd}-8\\,\\mathcal C''^{(1)}_{(abc;d)}-2\\bigl[\\mathcal D'^{(1)}_{ab;cd}+\\mathcal D'^{(1)}_{bc;da}\\bigr]\\\\&+\\tfrac23\\,\\partial_a\\mathcal L''^{(2)}_{bcd}+2\\,\\partial_d\\mathcal L''^{(2)}_{abc}-4\\,g^{(2)}_{(ab}g^{(1)}_{cd)}+4\\,\\mathcal L'^{(1)}_{(abcd)}\\end{aligned}",
   "uses": [
    "C",
    "C3",
    "D",
    "L3",
    "L4",
    "Q"
   ]
  }
 },
 "blocks": [
  {
   "id": "A",
   "sym": "\\mathcal A^a_{mn},\\ \\xi^a_m",
   "def": "i\\langle u_m\\vert\\partial_au_n\\rangle,\\ \\ i\\langle u_m\\vert\\partial_au_m\\rangle",
   "name": "Interband and intraband Berry connection"
  },
  {
   "id": "cov",
   "sym": "(X)_{mn;c}",
   "def": "(\\partial_c-i\\xi^c_m+i\\xi^c_n)X_{mn}",
   "name": "Covariant derivative"
  },
  {
   "id": "bn",
   "sym": "\\overline{X}_{mn},\\ (\\overline{X}_{(r)})_{mn}",
   "def": "X_{mn}/\\varepsilon_{mn},\\ \\ X_{mn}/\\varepsilon^r_{mn}",
   "name": "Band normalization (b.-n.)"
  },
  {
   "id": "Q",
   "sym": "\\mathcal Q^{(r)}_{ab}=g-\\tfrac i2\\Omega",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\mathcal A^b\\bigr)_{nn}",
   "name": "(b.-n.) quantum geometric tensor"
  },
  {
   "id": "C",
   "sym": "\\mathcal C^{(r)}_{abc}=\\mathcal C'+i\\mathcal C''",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\,(\\overline{\\mathcal A}{}^b)_{;c}\\bigr)_{nn}",
   "name": "(b.-n.) quantum connection"
  },
  {
   "id": "C3",
   "sym": "\\mathcal C^{(r)}_{abc;d}=\\mathcal C'+i\\mathcal C''",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\mathcal A^b\\,\\overline{(\\overline{\\mathcal A}{}^c)_{;d}}\\bigr)_{nn}",
   "name": "(b.-n.) 3-band quantum connection"
  },
  {
   "id": "D",
   "sym": "\\mathcal D^{(r)}_{ab;cd}=\\mathcal D'+i\\mathcal D''",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\,\\bigl(\\overline{(\\overline{\\mathcal A}{}^b)_{;c}}\\bigr)_{;d}\\bigr)_{nn}",
   "name": "(b.-n.) 2nd-order quantum connection"
  },
  {
   "id": "L3",
   "sym": "\\mathcal L^{(r)}_{abc}=\\mathcal L'+i\\mathcal L''",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\mathcal A^b\\,\\overline{\\mathcal A}{}^c\\bigr)_{nn}",
   "name": "(b.-n.) 3-band loop"
  },
  {
   "id": "L4",
   "sym": "\\mathcal L^{(r)}_{abcd}=\\mathcal L'+i\\mathcal L''",
   "def": "\\bigl(\\overline{\\mathcal A}{}^a_{(r)}\\mathcal A^b\\,\\overline{\\mathcal A^c\\,\\overline{\\mathcal A}{}^d}\\bigr)_{nn}",
   "name": "(b.-n.) 4-band loop"
  }
 ],
 "conventions": [
  "\\(\\langle X\\rangle\\equiv-e\\sum_n\\int_{\\mathbf k}f_nX_n\\); \\(\\langle X\\rangle_i\\) uses \\(\\delta f^{(i)}_n\\) in place of \\(f_n\\).",
  "\\(j^{(N)}_a=\\sigma^{(N)}_{a;c_1\\cdots c_N}E_{c_1}\\cdots E_{c_N}\\); the expressions are averaged over the permutations of \\(c_1\\cdots c_N\\).",
  "\\(\\tilde{\\mathcal A}^{(N,r)}_{n,a}=\\tilde{\\mathcal A}^{(N,r)}_{n,a;b_1\\cdots b_N}E_{b_1}\\cdots E_{b_N}\\) is the dressed Berry connection at order \\(E^N\\tau^{-r}\\).",
  "Parentheses around indices average over all orderings; \\((XYZ)_{nn}\\equiv\\sum_{m,l}X_{nm}Y_{ml}Z_{ln}\\)."
 ]
};
