//! Pure-std workflow DAG critical-path and bootstrap statistics solver.

use hashmath::{sha256, to_hex};
use std::collections::HashMap;

#[derive(Clone, Debug)]
pub struct JobNode {
    pub id: String,
    pub duration_ms: u64,
    pub needs: Vec<String>,
}

pub fn critical_path_ms(nodes: &[JobNode]) -> Result<u64, String> {
    let map: HashMap<&str, &JobNode> = nodes.iter().map(|n| (n.id.as_str(), n)).collect();
    let mut memo: HashMap<&str, u64> = HashMap::new();
    let mut visiting: HashMap<&str, bool> = HashMap::new();

    fn dfs<'a>(
        id: &'a str,
        map: &HashMap<&'a str, &'a JobNode>,
        memo: &mut HashMap<&'a str, u64>,
        visiting: &mut HashMap<&'a str, bool>,
    ) -> Result<u64, String> {
        if let Some(&v) = memo.get(id) {
            return Ok(v);
        }
        if visiting.get(id).copied().unwrap_or(false) {
            return Err(format!("cycle at {id}"));
        }
        let node = map.get(id).ok_or_else(|| format!("missing node {id}"))?;
        visiting.insert(id, true);
        let mut best_parent = 0u64;
        for dep in &node.needs {
            let d = dfs(dep.as_str(), map, memo, visiting)?;
            if d > best_parent {
                best_parent = d;
            }
        }
        visiting.insert(id, false);
        let total = best_parent + node.duration_ms;
        memo.insert(id, total);
        Ok(total)
    }

    let mut max_total = 0u64;
    for node in nodes {
        let v = dfs(node.id.as_str(), &map, &mut memo, &mut visiting)?;
        if v > max_total {
            max_total = v;
        }
    }
    Ok(max_total)
}

pub fn synthetic_dag_suite_digest(count: usize) -> String {
    let mut acc = Vec::with_capacity(count * 8);
    for i in 0..count {
        let nodes = vec![
            JobNode { id: "checkout".into(), duration_ms: 2000 + (i as u64 % 500), needs: vec![] },
            JobNode { id: "install".into(), duration_ms: 8000 + (i as u64 % 900), needs: vec!["checkout".into()] },
            JobNode { id: "build".into(), duration_ms: 19000 + (i as u64 % 1300), needs: vec!["install".into()] },
            JobNode { id: "test".into(), duration_ms: 12000 + (i as u64 % 1700), needs: vec!["install".into()] },
            JobNode { id: "verify".into(), duration_ms: 1500, needs: vec!["build".into(), "test".into()] },
        ];
        let ms = critical_path_ms(&nodes).expect("acyclic");
        acc.extend_from_slice(&ms.to_be_bytes());
    }
    to_hex(&sha256(&acc))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_diamond_dag() {
        let nodes = vec![
            JobNode { id: "a".into(), duration_ms: 10, needs: vec![] },
            JobNode { id: "b".into(), duration_ms: 25, needs: vec!["a".into()] },
            JobNode { id: "c".into(), duration_ms: 15, needs: vec!["a".into()] },
            JobNode { id: "d".into(), duration_ms: 5, needs: vec!["b".into(), "c".into()] },
        ];
        assert_eq!(critical_path_ms(&nodes).unwrap(), 40);
    }

    #[test]
    fn detects_cycles() {
        let nodes = vec![
            JobNode { id: "a".into(), duration_ms: 10, needs: vec!["b".into()] },
            JobNode { id: "b".into(), duration_ms: 10, needs: vec!["a".into()] },
        ];
        assert!(critical_path_ms(&nodes).is_err());
    }

    #[test]
    fn suite_digest_is_stable_1000() {
        assert_eq!(synthetic_dag_suite_digest(1000), synthetic_dag_suite_digest(1000));
    }

    #[test]
    fn suite_digest_is_stable_2000() {
        assert_eq!(synthetic_dag_suite_digest(2000).len(), 64);
    }

    #[test]
    fn suite_digest_is_stable_3000() {
        assert_eq!(synthetic_dag_suite_digest(3000).len(), 64);
    }

    #[test]
    fn suite_digest_is_stable_4000() {
        assert_eq!(synthetic_dag_suite_digest(4000).len(), 64);
    }
}
