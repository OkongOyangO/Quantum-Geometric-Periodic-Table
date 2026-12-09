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
  "1,0": {
   "name": "Berry connection polarizability (positional shift)",
   "refs": [
    "gao2014field",
    "komissarov2024quantum"
   ]
  },
  "2,0": {
   "name": "Second-order static cell; its symmetric part is the tensor of the third-order intrinsic Hall effect",
   "refs": [
    "xiang2022third"
   ]
  }
 },
 "conventions": [
  "\\(\\langle X\\rangle\\equiv-e\\sum_n\\int_{\\mathbf k}f_nX_n\\); \\(\\langle X\\rangle_i\\) uses \\(\\delta f^{(i)}_n\\) in place of \\(f_n\\).",
  "\\(j^{(N)}_a=\\sigma^{(N)}_{a;c_1\\cdots c_N}E_{c_1}\\cdots E_{c_N}\\); the expressions are averaged over the permutations of \\(c_1\\cdots c_N\\).",
  "\\(\\tilde{\\mathcal A}^{(N,r)}_{n,a}=\\tilde{\\mathcal A}^{(N,r)}_{n,a;b_1\\cdots b_N}E_{b_1}\\cdots E_{b_N}\\) is the dressed Berry connection at order \\(E^N\\tau^{-r}\\).",
  "Parentheses around indices average over all orderings; \\((XYZ)_{nn}\\equiv\\sum_{m,l}X_{nm}Y_{ml}Z_{ln}\\)."
 ]
};
