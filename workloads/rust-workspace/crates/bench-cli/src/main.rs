use dagsolve::synthetic_dag_suite_digest;
use hashmath::{matrix_checksum, merkle_root, sha256, to_hex};

fn run_benchmark_kernel() -> String {
    let leaves: Vec<[u8; 32]> = (0u32..8192).map(|i| sha256(&i.to_be_bytes())).collect();
    let root = to_hex(&merkle_root(&leaves));
    let mat = matrix_checksum::<128>(20261231);
    let dag = synthetic_dag_suite_digest(2000);
    format!("{{\"merkleRoot\":\"{root}\",\"matrixChecksum\":{mat},\"dagDigest\":\"{dag}\"}}")
}

fn main() {
    println!("{}", run_benchmark_kernel());
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cli_kernel_produces_json() {
        let out = run_benchmark_kernel();
        assert!(out.starts_with('{') && out.ends_with('}'));
        assert!(out.contains("merkleRoot"));
    }

    #[test]
    fn cli_kernel_is_deterministic() {
        assert_eq!(run_benchmark_kernel(), run_benchmark_kernel());
    }
}
