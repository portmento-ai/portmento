# Evaluations

Run `python3 run_evals.py` from this directory against a configured local runtime and control plane.

Set `PORTMENTO_EVAL_TOKEN` to the calling user's bearer token. Review the endpoint URLs, company and tenant IDs, and other settings at the top of the script before running it.

The runner expects a local `afs_evals.csv` input and writes `afs_evals_results.csv`. Both are ignored to keep production prompts, responses, and evaluation results out of Git. See the script for the expected input fields and derived output columns.
